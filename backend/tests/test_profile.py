def _register_and_auth(client, email: str, password: str = "securepassword123") -> dict[str, str]:
    reg_res = client.post("/register", json={"email": email, "password": password})
    assert reg_res.status_code == 200
    login_res = client.post(
        "/login",
        data={"username": email, "password": password},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_get_profile_requires_authentication(client):
    res = client.get("/users/me")
    assert res.status_code == 401


def test_get_profile_returns_defaults_without_password_leak(client):
    headers = _register_and_auth(client, "profile_defaults@example.com")

    res = client.get("/users/me", headers=headers)
    assert res.status_code == 200
    data = res.json()

    assert data["email"] == "profile_defaults@example.com"
    assert data["full_name"] is None
    assert data["target_role"] is None
    assert data["location"] is None
    assert data["timezone"] == "UTC"
    assert data["avatar_url"] is None
    assert data["email_notifications_enabled"] is True
    assert data["streak_reminders_enabled"] is True
    assert data["calendar_reminders_enabled"] is True
    assert data["onboarding_completed"] is False
    assert "password" not in data
    assert "hashed_password" not in data


def test_patch_profile_partial_update_preserves_existing_fields(client):
    headers = _register_and_auth(client, "partial_profile@example.com")

    first = client.patch(
        "/users/me",
        json={
            "full_name": "  Andrés Mendoza  ",
            "target_role": "QA Automation Engineer",
            "location": "Bogotá, Colombia",
            "timezone": "America/Bogota",
        },
        headers=headers,
    )
    assert first.status_code == 200
    first_data = first.json()
    assert first_data["full_name"] == "Andrés Mendoza"
    assert first_data["location"] == "Bogotá, Colombia"

    # Parche parcial: solo cambia target_role y un toggle; los demás campos NO se borran
    second = client.patch(
        "/users/me",
        json={
            "target_role": "Senior SDET",
            "streak_reminders_enabled": False,
            "onboarding_completed": True,
        },
        headers=headers,
    )
    assert second.status_code == 200
    second_data = second.json()
    assert second_data["full_name"] == "Andrés Mendoza"
    assert second_data["location"] == "Bogotá, Colombia"
    assert second_data["timezone"] == "America/Bogota"
    assert second_data["target_role"] == "Senior SDET"
    assert second_data["email_notifications_enabled"] is True
    assert second_data["streak_reminders_enabled"] is False
    assert second_data["calendar_reminders_enabled"] is True
    assert second_data["onboarding_completed"] is True


def test_patch_profile_email_requires_valid_current_password(client):
    headers = _register_and_auth(client, "email_guard@example.com", "MySecret123!")

    missing_pwd = client.patch(
        "/users/me",
        json={"email": "new_guard@example.com"},
        headers=headers,
    )
    assert missing_pwd.status_code == 401

    wrong_pwd = client.patch(
        "/users/me",
        json={"email": "new_guard@example.com", "current_password": "WrongPassword!"},
        headers=headers,
    )
    assert wrong_pwd.status_code == 401

    # Sin cambios tras los intentos fallidos
    current = client.get("/users/me", headers=headers)
    assert current.json()["email"] == "email_guard@example.com"


def test_patch_profile_email_change_success_and_duplicate_rejected(client):
    _register_and_auth(client, "taken@example.com", "Pass123!")
    headers = _register_and_auth(client, "old_email@example.com", "CurrentPass123!")

    duplicate_res = client.patch(
        "/users/me",
        json={"email": "taken@example.com", "current_password": "CurrentPass123!"},
        headers=headers,
    )
    assert duplicate_res.status_code == 400
    assert duplicate_res.json()["detail"] == "Email is already registered"

    success_res = client.patch(
        "/users/me",
        json={"email": "New_Email@Example.com", "current_password": "CurrentPass123!"},
        headers=headers,
    )
    assert success_res.status_code == 200
    assert success_res.json()["email"] == "new_email@example.com"

    # El JWT existente sigue funcionando porque sub guarda user.id
    me_res = client.get("/users/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "new_email@example.com"

    # Login con el correo nuevo funciona; con el viejo falla
    new_login = client.post(
        "/login",
        data={"username": "new_email@example.com", "password": "CurrentPass123!"},
    )
    assert new_login.status_code == 200
    old_login = client.post(
        "/login",
        data={"username": "old_email@example.com", "password": "CurrentPass123!"},
    )
    assert old_login.status_code == 401


def test_patch_profile_avatar_validation_and_removal(client):
    headers = _register_and_auth(client, "avatar_user@example.com")
    valid_png = (
        "data:image/png;base64,"
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    )

    ok_res = client.patch("/users/me", json={"avatar_url": valid_png}, headers=headers)
    assert ok_res.status_code == 200
    assert ok_res.json()["avatar_url"] == valid_png

    # Vectores inseguros o no soportados deben rechazarse
    for bad_avatar in [
        "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+",
        "javascript:alert(1)",
        "https://evil.example.com/avatar.png",
        "data:image/png;base64,not*valid*base64!",
        "data:image/png;base64," + ("A" * 200_005),
    ]:
        bad_res = client.patch(
            "/users/me",
            json={"avatar_url": bad_avatar},
            headers=headers,
        )
        assert bad_res.status_code == 422

    # Vaciar o enviar null elimina el avatar
    clear_res = client.patch("/users/me", json={"avatar_url": None}, headers=headers)
    assert clear_res.status_code == 200
    assert clear_res.json()["avatar_url"] is None


def test_patch_profile_rejects_invalid_fields_and_null_non_nullable(client):
    headers = _register_and_auth(client, "validation_user@example.com")

    for bad_payload in [
        {"timezone": None},
        {"timezone": "Bogota"},
        {"timezone": "America/Bogota/Extra/Segment"},
        {"email": None},
        {"email": "not-an-email"},
        {"full_name": "X" * 36},
        {"target_role": "Y" * 51},
        {"location": "Z" * 101},
        {"email_notifications_enabled": None},
        {"streak_reminders_enabled": None},
        {"calendar_reminders_enabled": None},
        {"onboarding_completed": None},
    ]:
        res = client.patch("/users/me", json=bad_payload, headers=headers)
        assert res.status_code == 422

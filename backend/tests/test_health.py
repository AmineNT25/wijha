def test_racine_ok(client):
    reponse = client.get("/")
    assert reponse.status_code == 200
    assert reponse.json() == {"status": "ok"}


def test_me_renvoie_utilisateur_courant(client):
    reponse = client.get("/auth/me")
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["email"] == "eleve@test.ma"
    assert corps["role"] == "child"
    assert corps["profile"]["full_name"] == "Amina Test"


def test_register_et_login_desactives(client):
    # Gérés par Supabase : avec un corps valide, les deux routes renvoient 410 Gone.
    register_body = {
        "email": "nouveau@test.ma",
        "password": "secret123",
        "full_name": "Nouveau Compte",
        "role": "child",
    }
    assert client.post("/auth/register", json=register_body).status_code == 410
    assert (
        client.post(
            "/auth/login", data={"username": "nouveau@test.ma", "password": "secret123"}
        ).status_code
        == 410
    )

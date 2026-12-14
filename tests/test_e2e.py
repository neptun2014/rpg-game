"""End-to-end checks for Realms of the Forgotten (Playwright, Chromium)."""
from playwright.sync_api import expect


def _wait_ready(page):
    page.wait_for_function(
        "() => window.__APP && window.__APP.ready === true", timeout=30000
    )


def _new_mage(server_url, page, name="Aelwyn"):
    page.goto(server_url + "/")
    _wait_ready(page)
    if page.locator("html").get_attribute("lang") == "he":
        page.locator("#language-toggle").click()
    page.locator("#new-game").click()
    page.locator("#hero-name").fill(name)
    page.locator("#hero-appearance").select_option("ember")
    page.locator('[data-job="mage"]').click()
    page.locator("#begin-game").click()
    expect(page.locator("#hud")).to_be_visible()


def test_title_screen_and_language_toggle(server_url, page, shot):
    page.goto(server_url + "/")
    _wait_ready(page)
    expect(page).to_have_title("Realms of the Forgotten")
    expect(page.locator("#title-screen")).to_be_visible()
    expect(page.locator("#new-game")).to_be_visible()
    expect(page.locator("#continue-game")).to_be_hidden()

    expect(page.locator("html")).to_have_attribute("lang", "he")
    page.get_by_role("button", name="Switch to English").click()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.locator("#new-game")).to_have_text("Begin a new journey")
    shot("title-english")

    page.get_by_role("button", name="עברית").press("Enter")
    expect(page.locator("html")).to_have_attribute("lang", "he")
    shot("title-screen")


def test_character_creation_and_hud(server_url, page, shot):
    _new_mage(server_url, page)
    expect(page.locator("#hero-name-hud")).to_have_text("Aelwyn")
    expect(page.locator("#quest-title")).to_have_text("A Light in the Dark")
    expect(page.locator("#hotbar [data-skill]")).to_have_count(5)
    expect(page.locator("#zone-name")).to_have_text("Haven of the Last Light")
    shot("in-game-hud")


def test_first_quest_dialogue_advances_campaign(server_url, page, shot):
    _new_mage(server_url, page, "Mira")
    # The hero starts a short walk from the elder. Walk to the marker and interact.
    page.keyboard.down("w")
    page.wait_for_timeout(2600)
    page.keyboard.up("w")
    page.keyboard.down("a")
    page.wait_for_timeout(1300)
    page.keyboard.up("a")
    expect(page.locator("#interact-hint")).to_be_visible(timeout=7000)
    page.keyboard.press("e")
    expect(page.locator("#dialog")).to_be_visible(timeout=5000)
    expect(page.locator("#dialog-speaker")).to_contain_text("Mirael")
    shot("elder-dialogue")
    page.locator('[data-choice="quest"]').click()
    expect(page.locator("#dialog")).to_be_hidden()
    expect(page.locator("#quest-title")).to_have_text("The Wayfarer's Lessons")
    shot("quest-advanced")


def test_inventory_and_journal_open(server_url, page, shot):
    _new_mage(server_url, page, "Oren")
    page.locator("#inventory-button").click()
    expect(page.locator("#overlay")).to_be_visible()
    expect(page.locator("#overlay-content")).to_contain_text("Inventory")
    expect(page.locator("#overlay-content")).to_contain_text("Health Tonic")
    shot("inventory")
    page.locator("#overlay-content .panel-close").click()
    page.keyboard.press("j")
    expect(page.locator("#overlay-content")).to_contain_text("Quest journal")
    expect(page.locator("#overlay-content")).to_contain_text("The Wayfarer's Lessons")
    shot("journal")


def test_save_survives_reload(server_url, page, shot):
    _new_mage(server_url, page, "Saved Hero")
    page.reload()
    _wait_ready(page)
    expect(page.locator("#continue-game")).to_be_visible()
    page.locator("#continue-game").click()
    expect(page.locator("#hud")).to_be_visible()
    expect(page.locator("#hero-name-hud")).to_have_text("Saved Hero")
    shot("loaded-save")


def test_no_console_errors(server_url, page):
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(server_url + "/")
    _wait_ready(page)
    page.locator("#new-game").click()
    page.locator("#begin-game").click()
    expect(page.locator("#hud")).to_be_visible()
    assert errors == []

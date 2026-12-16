"""End-to-end checks for Realms of the Forgotten (Playwright, Chromium)."""
import math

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


def _walk_to_npc(page, npc_id, tolerance=3.5):
    """Walk toward an NPC using the live world coordinates, with held keys."""
    for _ in range(45):
        state = page.evaluate(
            """npcId => {
              const game = window.__APP.game;
              const npc = game.npcs.find(actor => actor.id === npcId);
              return { x: game.player.x, z: game.player.z, npcX: npc.x, npcZ: npc.z };
            }""",
            npc_id,
        )
        dx, dz = state["npcX"] - state["x"], state["npcZ"] - state["z"]
        if math.hypot(dx, dz) <= tolerance:
            return
        keys = []
        if dz < -0.3:
            keys.append("w")
        elif dz > 0.3:
            keys.append("s")
        if dx < -0.3:
            keys.append("a")
        elif dx > 0.3:
            keys.append("d")
        for key in keys:
            page.keyboard.down(key)
        page.wait_for_timeout(120)
        for key in keys:
            page.keyboard.up(key)
    raise AssertionError(f"Could not walk near {npc_id}; last position was {state}")


def test_title_screen_and_language_toggle(server_url, page, shot):
    page.goto(server_url + "/")
    _wait_ready(page)
    expect(page).to_have_title("Realms of the Forgotten")
    expect(page.locator("#title-screen")).to_be_visible()
    expect(page.locator("#new-game")).to_be_visible()
    expect(page.locator("#continue-game")).to_be_hidden()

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
    _walk_to_npc(page, "elder")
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

def _visit_professional(page, npc_id, service):
    page.evaluate("""id => {
        const g=__GAME.current, npc=g.npcs.find(n=>n.id===id);
        Object.assign(g.player,{x:npc.x,z:npc.z});
        g.refreshInteraction();
    }""", npc_id)
    page.keyboard.press("e")
    page.locator(f'[data-choice="service:{npc_id}:{service}"]').click(timeout=5000)

def test_workshop(server_url, page):
    _new_mage(server_url, page)
    _visit_professional(page, "blacksmith", "forge")
    page.locator('[data-op="kind"][data-value="0"]').click()
    page.locator('[data-text="name"]').fill("Silver echo")
    for i in range(4):
        page.locator('[data-op="stock"]').nth(i).click()
    page.locator('[data-op="trial"]').click()
    for _ in range(3):
        page.locator('[data-op="tap"]').click()
    page.locator('[data-op="finish"]').click()
    page.locator('[data-op="make"]').click()
    page.locator('[data-op="wear"]').click()
    expect(page.locator(".work h3").first).to_contain_text("Silver echo")
    assert page.evaluate("__GAME.current.save.workshop.equipped.weapon") == 1

def test_lab(server_url, page):
    _new_mage(server_url, page)
    page.evaluate("""() => {
      const g=__GAME.current; Object.assign(g.player,{x:19,z:2});
      for(const id of ['moonleaf','dewcap'])g.addItem('ingredient:'+id);
    }""")
    page.keyboard.press("i")
    page.locator('[data-action="open-alchemy"]').click()
    page.locator('[data-value="moonleaf"]').click()
    page.locator('[data-value="dewcap"]').click()
    page.locator('[data-value="lab"]').click()
    page.locator('[data-text="label"]').fill("First rain")
    page.locator('[data-op="batch"]').click()
    expect(page.locator(".work")).to_contain_text("First rain")
    page.locator('[data-op="drink"]').click()
    assert page.evaluate("__GAME.current.save.workshop.batches.length") == 0

def test_custom_spell(server_url, page):
    _new_mage(server_url, page)
    _visit_professional(page, "scribe", "spells")
    page.locator('[data-text="spellName"]').fill("North star")
    page.locator('[data-op="saveSpell"]').click(timeout=4000)
    page.locator('[data-op="equipSpell"]').click(timeout=4000)
    expect(page.locator('[data-skill="0"]')).to_have_attribute("title", "North star")
    page.reload()
    _wait_ready(page)
    page.locator("#continue-game").click(timeout=4000)
    expect(page.locator('[data-skill="0"]')).to_have_attribute("title", "North star")

def test_profession_panels_and_map(server_url, page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    _new_mage(server_url, page)
    page.set_viewport_size({"width": 390, "height": 844})
    specialists = {"forge":"blacksmith","spells":"scribe","paths":"trainer","gather":"toolmaker","nursery":"gardener"}
    stations = {"guilds":"guild","runes":"enchant","home":"home"}
    for tab in ["gear","sheet","lab","spells","party","home","paths","guilds","gather","sky","runes","archive","forge","nursery"]:
        if tab in specialists:
            _visit_professional(page, specialists[tab], tab)
        elif tab in stations:
            page.evaluate("""kind => {
                const g=__GAME.current, p=g.interactables.find(n=>n.kind===kind);
                Object.assign(g.player,{x:p.x,z:p.z});g.refreshInteraction();
            }""",stations[tab])
            page.keyboard.press("e")
        else:
            page.keyboard.press({"party":"Escape","sky":"Escape","archive":"j"}.get(tab,"i"))
            if tab=="lab":
                page.locator('[data-action="open-alchemy"]').click()
            page.locator(f'#overlay-content [data-value="{tab}"]').click(timeout=5000)
        assert page.evaluate("__GAME.ui.currentPanel.tab") == tab
        assert page.evaluate("document.querySelector('#overlay-content').scrollWidth <= document.querySelector('#overlay-content').clientWidth + 2"), tab
        page.keyboard.press("Escape")
    page.keyboard.press("m")
    page.locator("[data-map-filter]").select_option("guild", timeout=5000)
    page.locator("button[data-map-id]").first.click(timeout=5000)
    assert page.evaluate("__GAME.current.save.workshop.pins.length") == 1
    assert not errors, errors

def test_touch_hebrew_and_old_save(server_url, browser):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True,
                              is_mobile=True, user_agent="Mozilla/5.0 (Linux; Android 13) Mobile")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(server_url)
    _wait_ready(page)
    page.locator("#new-game").tap(timeout=6000)
    page.locator("#begin-game").tap(timeout=6000)
    page.locator("#inventory-button").tap(timeout=6000)
    page.locator('#overlay-content [data-value="sheet"]').tap(timeout=6000)
    expect(page.locator(".work")).to_contain_text("מאנה")
    page.set_viewport_size({"width": 844, "height": 390})
    page.locator(".panel-close").tap(timeout=6000)
    page.locator("#pause-button").tap(timeout=6000)
    page.locator('[data-action="pause-action"][data-value="quests"]').tap(timeout=6000)
    page.locator('nav [data-value="archive"]').tap(timeout=6000)
    assert page.evaluate("__GAME.ui.currentPanel.tab") == "archive"
    page.evaluate("""() => {
        const key='realms-forgotten-saves-v1', saves=JSON.parse(localStorage.getItem(key));
        const s=saves[0]; delete s.workshop; s.version=5; s.gold=452;
        s.alchemy.recipes=['wildheart']; s.inventory.ore=9;
        s.equipment.weapon='Dawnwood blade'; s.questCompleted=['arrival'];
        localStorage.setItem(key,JSON.stringify(saves));
    }""")
    page.reload()
    _wait_ready(page)
    page.locator("#continue-game").tap(timeout=6000)
    saved = page.evaluate("__GAME.current.save")
    assert saved["version"] == 6 and saved["gold"] == 452 and saved["inventory"]["ore"] == 9
    assert saved["alchemy"]["recipes"] == ["wildheart"]
    assert saved["equipment"]["weapon"] == "Dawnwood blade"
    assert saved["questCompleted"] == ["arrival"] and saved["workshop"]["items"] == []
    assert not errors, errors
    ctx.close()

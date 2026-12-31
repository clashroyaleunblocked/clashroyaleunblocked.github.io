(function () {
    "use strict";
    const loader = document.getElementById("vf-load");
    const status = document.getElementById("ldStatus");
    const help = document.getElementById("ldHelp");
    const retry = document.getElementById("ldRetry");
    const intro = document.getElementById("ldIntro");
    const stage = document.getElementById("stage");
    const gameURL = new URL("./js/game.js", document.baseURI).href;
    let started = false, ready = false, failed = false;

    addEventListener("vf-ready", () => { ready = true; }, { once: true });

    function showFailure(reason) {
        if (ready || failed) return;
        failed = true;
        dispatchEvent(new Event("vf-startup-failed"));
        loader.setAttribute("data-failed", "");
        status.classList.add("err");
        status.textContent = /webgl|3d graphics/i.test(String(reason))
            ? "3D graphics are unavailable in this browser."
            : "The arena could not load. Please try again.";
        intro.hidden = true;
        help.hidden = false;
        retry.hidden = false;
        stage.hidden = true;
    }

    function startGame() {
        if (started || failed) return;
        started = true;

        // Avoid requesting the large engine if the required graphics API is unavailable.
        let gl = null;
        try { gl = document.createElement("canvas").getContext("webgl2"); } catch (_) {}
        if (!gl) {
            showFailure("WebGL 2");
            return;
        }
        try { gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (_) {}
        gl = null;

        // The game reads viewport and HUD geometry during initialization.
        // Reveal stage behind the full-screen loader before importing the unchanged engine.
        stage.hidden = false;
        import(gameURL).catch(error => showFailure(error?.message || error));
    }

    retry.addEventListener("click", () => location.reload());
    addEventListener("vf-startup-error", event => showFailure(event.detail));
    startGame();
})();

document.addEventListener("DOMContentLoaded", function() {
  const scene1 = document.querySelector("#scene1"); // Prüfe, ob alle benötigten Elemente für Szenewechsel vorhanden sind, sonst abbrechen // Diese Elemente sind notwendig, um zwischen den beiden Szenen wechseln zu können
  const scene2 = document.querySelector("#scene2");
  const toScene1 = document.querySelector("#toScene1");
  const toScene2 = document.querySelector("#toScene2");
  if (!scene1 || !scene2 || !toScene1 || !toScene2) {
    console.warn("Wichtige Elemente für Szenewechsel fehlen. Script wird nicht ausgeführt."); // Beende das Script, wenn eines der Elemente fehlt
    return;
  }

  toScene2.addEventListener("click", () => {
    scene1.setAttribute("position", "0 9999 0"); // Szene 1 wird aus dem Sichtbereich entfernt, indem sie weit nach oben verschoben wird
    scene2.setAttribute("position", "0 0 0"); // Szene 2 wird in den sichtbaren Bereich positioniert
  });

  toScene1.addEventListener("click", () => {
    scene2.setAttribute("position", "0 9999 0"); // Szene 2 wird aus dem Sichtbereich entfernt
    scene1.setAttribute("position", "0 0 0"); // Szene 1 wird in den sichtbaren Bereich positioniert
  });


  var isMobile = AFRAME.utils.device.isMobile(); // Erkennung, ob das Gerät ein mobiles Gerät ist
  var scene = document.querySelector("#mainScene"); // Hauptszene
  var camera = document.getElementById("camera"); // Kamera-Entity

  var hasControllerSupport = false; // Überprüfe, ob ein Gamepad (Controller) verbunden ist
  if (navigator.getGamepads) {
    var gamepads = navigator.getGamepads();
    hasControllerSupport = Array.from(gamepads).some(gp => gp && gp.connected); // Prüfe, ob mindestens ein Gamepad verbunden und aktiv ist
  }

  if (isMobile && !hasControllerSupport) {
    scene.setAttribute("vr-mode-ui", "enabled: true"); // Wenn mobiles Gerät ohne Controller: VR-Modus UI aktivieren und Cursor auf "fuse" setzen
    if (camera) {
      camera.setAttribute("cursor", "rayOrigin: entity; fuse: true; fuseTimeout: 1500"); // Cursor wird auf "entity" gesetzt, mit Fuse-Mechanismus (automatisches Auslösen nach 1,5 Sekunden)
    }
  } else {
    scene.setAttribute("vr-mode-ui", isMobile ? "enabled: true" : "enabled: false"); // Für andere Geräte: VR-Modus UI je nach Gerät aktivieren/deaktivieren
    if (camera) {
      camera.setAttribute("cursor", "rayOrigin: mouse"); // Cursor wird auf Mauszeiger gesetzt
    }
  }

  const pollenCount = 50; // Anzahl der Pollenpartikel, die erzeugt werden sollen
  let pollenEntities = []; // Array zur Speicherung der Pollen-Entities
  let pollenMoveInterval = null; // Intervall für die Bewegung der Pollen
  let pollenSpawnInterval = null; // Intervall für das periodische Erzeugen von Pollen

  function spawnPollen() {
    pollenEntities.forEach(p => {
      if (p.parentNode) p.parentNode.removeChild(p); // Entferne alle vorhandenen Pollen aus der Szene, um Duplikate zu vermeiden
    });
    pollenEntities = [];

    for (let i = 0; i < pollenCount; i++) {
      const pollen = document.createElement("a-entity");
      const x = (Math.random() - 0.5) * 20; // Zufällige Startposition innerhalb eines Bereichs // x zwischen -10 und 10
      const y = Math.random() * 8 + 1;      // y zwischen 1 und 9
      const z = (Math.random() - 0.5) * 20; // z zwischen -10 und 10

      pollen.setAttribute("geometry", { primitive: "sphere", radius: 0.02 }); // Setze Geometrie als kleine Kugel
      pollen.setAttribute("material", { color: "#ffff99", opacity: 0.8 }); // Material mit gelber Farbe und leichter Transparenz
      pollen.setAttribute("position", `${x} ${y} ${z}`); // Positioniere Pollen an der berechneten Startposition

      pollen.setAttribute("animation__floatX", {
        property: "position.x",
        dir: "alternate", // Animation läuft hin und her
        dur: 4000 + Math.random() * 3000, // Dauer variiert zufällig zwischen 4-7 Sekunden
        easing: "easeInOutSine", // sanfter Übergang
        loop: true, // unendliche Wiederholung
        to: x + (Math.random() * 0.6 - 0.3) // Zielposition leicht versetzt vom Startwert
      });

      pollen.setAttribute("animation__floatY", {
        property: "position.y",
        dir: "alternate",
        dur: 4000 + Math.random() * 3000,
        easing: "easeInOutSine",
        loop: true,
        to: y + (Math.random() * 0.6 - 0.3)
      });

      pollen.setAttribute("animation__floatZ", {
        property: "position.z",
        dir: "alternate",
        dur: 4000 + Math.random() * 3000,
        easing: "easeInOutSine",
        loop: true,
        to: z + (Math.random() * 0.6 - 0.3)
      });

      pollen._pollenBasePosition = { x, y, z }; // Speichere die Basisposition für spätere Bewegung
      pollen._pollenRightOffset = 0; // Initialisiere einen Offset für die seitliche Bewegung nach rechts

      scene1.appendChild(pollen); // Füge den Pollen der Szene 1 hinzu
      pollenEntities.push(pollen); // Speichere das Pollen-Entity im Array
    }
  }

  function startPollenMovement() {
    if (pollenMoveInterval) clearInterval(pollenMoveInterval); // Vorheriges Intervall löschen
    pollenMoveInterval = setInterval(() => {
      pollenEntities.forEach(pollen => {
        pollen._pollenRightOffset += 0.01; // Erhöhe den Offset, um Bewegung zu simulieren
        const pos = pollen.getAttribute("position"); // Aktuelle Position abrufen
        pollen.setAttribute("position", {
          x: pollen._pollenBasePosition.x + pollen._pollenRightOffset, // Setze neue Position mit leicht verschobener X-Koordinate
          y: pos.y, // Y bleibt durch Animation unverändert
          z: pos.z  // Z bleibt durch Animation unverändert
        });
      });
    }, 50); // Alle 50ms Position aktualisieren für flüssige Bewegung
  }

  function stopPollenMovement() {
    if (pollenMoveInterval) clearInterval(pollenMoveInterval);
    pollenMoveInterval = null;
  }

  function startPollenSpawning() {
    spawnPollen(); // Erzeuge initial Pollen
    startPollenMovement(); // Starte Bewegung der Pollen
    if (pollenSpawnInterval) clearInterval(pollenSpawnInterval); // Vorheriges Intervall löschen
    pollenSpawnInterval = setInterval(() => {
      spawnPollen(); // Alle 4 Sekunden werden neue Pollen erzeugt, um das System frisch zu halten
    }, 4000);
  }

  function stopPollenSpawning() {
    if (pollenSpawnInterval) clearInterval(pollenSpawnInterval);
    pollenSpawnInterval = null;
    stopPollenMovement(); // Bewegung ebenfalls stoppen
    pollenEntities.forEach(p => {
      if (p.parentNode) p.parentNode.removeChild(p); // Entferne alle Pollen-Entities aus der Szene
    });
    pollenEntities = [];
  }

  const starCount = 60; // Anzahl der Sterne, die erzeugt werden sollen

  function createStars() {
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("a-entity");
      const x = (Math.random() - 0.5) * 50;  // Zufällige Positionierung der Sterne in einem großen Bereich über der Szene // x zwischen -25 und 25
      const y = Math.random() * 10 + 10;     // y zwischen 10 und 20 (hoch oben)
      const z = (Math.random() - 0.5) * 50;  // z zwischen -25 und 25

      star.setAttribute("geometry", { primitive: "sphere", radius: 0.1 }); // Setze Geometrie als größere Kugel (Stern)
      star.setAttribute("material", { shader: "standard", emissive: "white", emissiveIntensity: 3 }); // Material mit Emissive-Eigenschaft für Leuchten, Intensität auf 3 gesetzt für Helligkeit
      star.setAttribute("position", `${x} ${y} ${z}`); // Positioniere den Stern an der berechneten Position
      star.classList.add("clickable"); // Klasse für Interaktion mit Raycaster

      const halo = document.createElement("a-sphere"); // Erzeuge einen Halo (leuchtender Schein) um den Stern als Kind-Entity
      halo.setAttribute("radius", 0.25); // Größer als der Stern selbst
      halo.setAttribute("material", { color: "white", transparent: true, opacity: 0.15, shader: "standard" }); // Material mit weißer Farbe, Transparenz und niedriger Opazität für den Halo-Effekt
      star.appendChild(halo); // Füge den Halo dem Stern hinzu

      star.setAttribute("animation__pulse", {
        property: "material.emissiveIntensity", // Animation für das Pulsieren der Emissive-Intensität des Sterns // Animierte Eigenschaft
        dir: "alternate", // Animation läuft hin und her (auf- und absteigend)
        dur: 2000, // Dauer 2 Sekunden
        easing: "easeInOutSine", // sanfter Übergang
        loop: true, // unendliche Wiederholung
        from: 3, // Startwert
        to: 5    // Zielwert (maximale Leuchtstärke)
      });

      star.addEventListener("raycaster-intersected", () => {
        star.removeAttribute("animation__pulse"); // Stoppe die Pulsationsanimation
        star.setAttribute("material", "emissiveIntensity", 10); // Setze die Emissive-Intensität auf einen hohen Wert für Hervorhebung
        halo.removeAttribute("animation__opacityPulse"); // Entferne eventuelle Opacity-Pulsationsanimation des Halos
        halo.setAttribute("material", "opacity", 0.6); // Erhöhe die Opazität des Halos, um ihn deutlicher sichtbar zu machen
      });

      star.addEventListener("raycaster-intersected-cleared", () => {
        star.setAttribute("animation__pulse", { // Setze die Pulsationsanimation wieder zurück, damit der Stern wieder pulsiert
          property: "material.emissiveIntensity",
          dir: "alternate",
          dur: 2000,
          easing: "easeInOutSine",
          loop: true,
          from: 3,
          to: 5
        });
      });

      scene2.appendChild(star); // Füge den Stern der Szene 2 hinzu
    }
  }

  if (scene1 && scene2) { // Starte Pollen- und Sternsysteme nur wenn Szene1 und Szene2 existieren
    startPollenSpawning(); // Pollen-System starten
    createStars();         // Sterne erzeugen
  }
});
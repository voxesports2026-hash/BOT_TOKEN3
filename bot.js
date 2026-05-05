import {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  Colors,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ComponentType,
} from "discord.js";

const BOT_TOKEN = process.env.BOT_TOKEN3;
const ADMIN_ID = "1321788014409814051";
const MAX_USES = 3;

if (!BOT_TOKEN) {
  console.error("FEHLER: BOT_TOKEN3 ist nicht gesetzt!");
  process.exit(1);
}

const usageMap = new Map();

const consoleTweaks = {
  ps4: {
    name: "PlayStation 4",
    emoji: "🎮",
    color: Colors.Blue,
    tweaks: [
      "**Setze DNS auf Googles Server:** Gehe zu Einstellungen → Netzwerk → Internetverbindung einrichten → DNS manuell → Primär: `8.8.8.8` / Sekundär: `8.8.4.4`",
      "**Aktiviere Rest-Modus für Downloads:** Einstellungen → Energiesparen → Im Ruhemodus verfügbare Funktionen → Downloads aktivieren",
      "**Leere den Cache:** Halte den Einschalter 7 Sekunden bis du zwei Pieptöne hörst (Safe Mode) → Option 1 (Neustart) — löscht temporäre Daten",
      "**Rebuild Database:** Safe Mode → Option 5 — behebt Lags, Abstürze und lange Ladezeiten",
      "**Aktiviere 2.4GHz WLAN** statt 5GHz für stabilere Verbindung bei größerer Distanz zum Router",
      "**Verwende LAN-Kabel** statt WLAN für deutlich niedrigere Latenz",
    ],
  },
  ps4pro: {
    name: "PlayStation 4 Pro",
    emoji: "🎮",
    color: Colors.Blue,
    tweaks: [
      "**Aktiviere Boost-Modus:** Einstellungen → System → Boost-Modus aktivieren (beschleunigt alte PS4-Spiele)",
      "**4K/HDR korrekt einstellen:** Einstellungen → Sound und Bildschirm → Videoausgang → Auflösung auf 2160p und HDR auf Automatisch",
      "**Setze DNS auf Googles Server:** Einstellungen → Netzwerk → DNS manuell → `8.8.8.8` / `8.8.4.4`",
      "**Rebuild Database:** Safe Mode (7 Sek. halten) → Option 5 — behebt Lags und lange Ladezeiten",
      "**Supersampling aktivieren:** Einstellungen → System → Supersampling-Modus (verbessert Bildqualität auf 1080p-Bildschirmen)",
      "**Verwende LAN-Kabel** für niedrigste Latenz im Online-Gaming",
    ],
  },
  ps5: {
    name: "PlayStation 5",
    emoji: "🎮",
    color: Colors.Blue,
    tweaks: [
      "**120Hz aktivieren:** Einstellungen → Bildschirm und Video → Videoausgang → 120Hz-Ausgabe aktivieren (nur mit kompatiblem TV/Monitor)",
      "**VRR aktivieren:** Einstellungen → Bildschirm und Video → Variable Bildwiederholrate aktivieren (reduziert Tearing)",
      "**Performance-Modus:** In jedem Spiel unter Einstellungen → Game Presets → Leistungsmodus wählen (höhere FPS)",
      "**Setze DNS:** Einstellungen → Netzwerk → DNS manuell → Primär: `1.1.1.1` / Sekundär: `1.0.0.1` (Cloudflare — schneller)",
      "**Rebuild Database (Safe Mode):** Konsole ausschalten → Einschalter 7 Sek. halten → Option 5",
      "**Verwende LAN-Kabel** für Gigabit-Verbindung und niedrigste Latenz",
    ],
  },
  xbox: {
    name: "Xbox (Series X/S & One)",
    emoji: "🎮",
    color: Colors.Green,
    tweaks: [
      "**Setze DNS auf Googles Server:** Einstellungen → Allgemein → Netzwerkeinstellungen → Erweiterte Einstellungen → DNS → `8.8.8.8` / `8.8.4.4`",
      "**120fps aktivieren:** Einstellungen → Allgemein → TV & Anzeige → Video-Modi → 120Hz erlauben aktivieren",
      "**Auto HDR aktivieren:** Einstellungen → Allgemein → TV & Anzeige → Video-Modi → Auto HDR aktivieren",
      "**Energiemodus auf Sofortbereitschaft:** Einstellungen → Allgemein → Energie → Sofortbereitschaft (schnellere Startzeiten)",
      "**Cache leeren:** Einstellungen → Geräte & Streaming → Blu-Ray → Persistent Storage löschen — hilft bei Lags",
      "**Verwende LAN-Kabel** für stabilste Online-Verbindung",
    ],
  },
  switch: {
    name: "Nintendo Switch",
    emoji: "🎮",
    color: Colors.Red,
    tweaks: [
      "**Setze DNS auf Googles Server:** Systemeinstellungen → Internet → Verbindung bearbeiten → DNS-Einstellungen → Manuell → `8.8.8.8` / `8.8.4.4`",
      "**Dock-Modus optimieren:** Stelle sicher, dass das HDMI-Kabel direkt ins TV geht (kein Verteiler) für beste Bildqualität",
      "**Flugzeugmodus für bessere FPS:** Bei Einzelspieler-Games kurz WLAN aus — reduziert Hintergrundprozesse",
      "**Konsole regelmäßig ausschalten** (nicht nur Standby) um Arbeitsspeicher freizugeben",
      "**SD-Karte Klasse A2 verwenden** für schnellere Ladezeiten bei Spielen auf der Karte",
      "**Joy-Con Drift vermeiden:** Analoge Sticks regelmäßig mit Druckluft reinigen",
    ],
  },
  switchlite: {
    name: "Nintendo Switch Lite",
    emoji: "🎮",
    color: Colors.Red,
    tweaks: [
      "**Setze DNS:** Systemeinstellungen → Internet → Verbindung bearbeiten → DNS manuell → `8.8.8.8` / `8.8.4.4`",
      "**Helligkeit anpassen:** Niedrigere Helligkeit spart Akku und reduziert Hitze → mehr Leistung länger",
      "**Flugzeugmodus** im Einzelspieler für bessere Akkulaufzeit und weniger Hintergrundlast",
      "**Konsole regelmäßig vollständig ausschalten** um RAM freizugeben (Hold Power → Ausschalten)",
      "**Schnelle SD-Karte:** Klasse A2 MicroSD für deutlich schnellere Ladezeiten",
      "**Temperatur beachten:** Switch Lite nicht in direkter Sonne spielen — drosselt bei Überhitzung automatisch",
    ],
  },
};

const generalConsoleTweaks = [
  "**Verwende LAN-Kabel** statt WLAN wo immer möglich für stabile, niedrige Latenz",
  "**Halte die Konsole sauber:** Lüftungsschlitze regelmäßig mit Druckluft ausblasen",
  "**Firmware immer aktuell halten** für beste Performance und Sicherheit",
  "**Schließe Hintergrund-Apps** bevor du ein Spiel startest",
];

const commands = [
  new SlashCommandBuilder()
    .setName("consoletweak")
    .setDescription("Erhalte personalisierte Tweaks für deine Konsole")
    .addStringOption(opt =>
      opt.setName("konsole")
        .setDescription("Wähle deine Konsole")
        .setRequired(true)
        .addChoices(
          { name: "PlayStation 4", value: "ps4" },
          { name: "PlayStation 4 Pro", value: "ps4pro" },
          { name: "PlayStation 5", value: "ps5" },
          { name: "Xbox (One / Series X/S)", value: "xbox" },
          { name: "Nintendo Switch", value: "switch" },
          { name: "Nintendo Switch Lite", value: "switchlite" },
        )
    ),
  new SlashCommandBuilder()
    .setName("uses")
    .setDescription("Zeigt wie viele Nutzungen du noch übrig hast"),
  new SlashCommandBuilder()
    .setName("request")
    .setDescription("Sende eine Anfrage an den Admin für mehr Nutzungen")
    .addStringOption(opt =>
      opt.setName("grund").setDescription("Warum möchtest du mehr Nutzungen?").setRequired(true)
    ),
].map(cmd => cmd.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  console.log(`✅ Console Tweak Bot online: ${client.user.tag}`);
  const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);
  try {
    for (const guild of client.guilds.cache.values()) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, guild.id), { body: [] });
    }
    console.log("🧹 Alte Guild-Commands gelöscht");
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log("✅ Slash-Commands registriert");
  } catch (err) {
    console.error("❌ Fehler beim Registrieren:", err);
  }
});

client.on("interactionCreate", async interaction => {
  if (interaction.isButton()) {
    const [action, userId] = interaction.customId.split("_");

    if (action !== "approve" && action !== "deny") return;
    if (interaction.user.id !== ADMIN_ID) {
      return interaction.reply({ content: "❌ Nur der Admin kann das.", ephemeral: true });
    }

    const disabledRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("done")
        .setLabel(action === "approve" ? "✅ Genehmigt" : "❌ Abgelehnt")
        .setStyle(action === "approve" ? ButtonStyle.Success : ButtonStyle.Danger)
        .setDisabled(true)
    );

    await interaction.update({ components: [disabledRow] });

    try {
      const targetUser = await client.users.fetch(userId);

      if (action === "approve") {
        usageMap.set(userId, 0);
        await targetUser.send(
          "✅ **Deine Anfrage wurde genehmigt!**\n\nDu hast wieder **3 Nutzungen** für `/consoletweak` erhalten. Viel Spaß! 🎮"
        );
        console.log(`[APPROVE] Nutzungen für ${userId} zurückgesetzt`);
      } else {
        await targetUser.send(
          "❌ **Deine Anfrage wurde abgelehnt.**\n\nDer Admin hat deine Anfrage für mehr Nutzungen leider abgelehnt."
        );
        console.log(`[DENY] Anfrage von ${userId} abgelehnt`);
      }
    } catch (err) {
      console.error("Fehler beim Benachrichtigen des Nutzers:", err);
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const { commandName, user } = interaction;

  if (commandName === "consoletweak") {
    const uses = usageMap.get(user.id) ?? 0;

    if (uses >= MAX_USES) {
      await interaction.reply({
        content: "❌ Du hast deine **3 kostenlosen Nutzungen** aufgebraucht!\nNutze `/request`, um eine Anfrage an den Admin zu schicken.",
        ephemeral: true,
      });
      return;
    }

    const konsole = interaction.options.getString("konsole", true);
    const data = consoleTweaks[konsole];

    const newUses = uses + 1;
    usageMap.set(user.id, newUses);
    const usesLeft = MAX_USES - newUses;

    const embed = new EmbedBuilder()
      .setTitle(`${data.emoji} Tweaks für ${data.name}`)
      .setColor(data.color)
      .setDescription(`Hier sind deine personalisierten Tweaks für die **${data.name}**:`)
      .addFields(
        {
          name: "🔧 Konsolen-Tweaks",
          value: data.tweaks.slice(0, 4).join("\n\n"),
        },
        {
          name: "🌐 Allgemeine Tipps",
          value: generalConsoleTweaks.slice(0, 2).join("\n\n"),
        },
        {
          name: "⚠️ Nutzungen übrig",
          value: usesLeft > 0
            ? `Du hast noch **${usesLeft}** ${usesLeft === 1 ? "Nutzung" : "Nutzungen"} übrig.`
            : "Keine Nutzungen mehr übrig. Nutze `/request` um mehr zu bekommen.",
        }
      )
      .setFooter({ text: "AUX Console Tweak Bot • Alle Änderungen auf eigene Gefahr!" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    console.log(`[TWEAK] ${user.tag} — ${data.name} — Nutzung ${newUses}/${MAX_USES}`);
  }

  if (commandName === "uses") {
    const uses = usageMap.get(user.id) ?? 0;
    const usesLeft = MAX_USES - uses;
    await interaction.reply({
      content: `Du hast noch **${usesLeft}/${MAX_USES}** Nutzungen übrig.`,
      ephemeral: true,
    });
  }

  if (commandName === "request") {
    const grund = interaction.options.getString("grund", true);
    try {
      const admin = await client.users.fetch(ADMIN_ID);

      const approveBtn = new ButtonBuilder()
        .setCustomId(`approve_${user.id}`)
        .setLabel("✅ Genehmigen")
        .setStyle(ButtonStyle.Success);

      const denyBtn = new ButtonBuilder()
        .setCustomId(`deny_${user.id}`)
        .setLabel("❌ Ablehnen")
        .setStyle(ButtonStyle.Danger);

      const row = new ActionRowBuilder().addComponents(approveBtn, denyBtn);

      const embed = new EmbedBuilder()
        .setTitle("📩 Neue Anfrage — Console Tweak Bot")
        .setColor(Colors.Yellow)
        .addFields(
          { name: "Nutzer", value: `${user.tag} (\`${user.id}\`)`, inline: true },
          { name: "Nutzungen verbraucht", value: `${usageMap.get(user.id) ?? 0}/${MAX_USES}`, inline: true },
          { name: "Grund", value: grund },
        )
        .setTimestamp();

      await admin.send({ embeds: [embed], components: [row] });

      await interaction.reply({
        content: "✅ Deine Anfrage wurde an den Admin geschickt! Du bekommst eine DM sobald sie bearbeitet wurde.",
        ephemeral: true,
      });
      console.log(`[REQUEST] ${user.tag} (${user.id}) — Grund: ${grund}`);
    } catch (err) {
      console.error("Fehler beim Senden der Admin-DM:", err);
      await interaction.reply({
        content: "❌ Konnte keine DM an den Admin senden. Bitte versuche es später erneut.",
        ephemeral: true,
      });
    }
  }
});

client.on("error", err => console.error("Discord Client Fehler:", err));
client.login(BOT_TOKEN);

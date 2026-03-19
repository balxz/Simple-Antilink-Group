const baileys = require("baileys")
const pino = require("pino")
const fs = require("fs")
const path = require("path")
const { clientsConfig, smsg } = require("#src/simple")

const cloneStatus = {}
async function startCloneBot(sender, sock, m) {
    let senderNum = sender.replace(/\D/g, "")
    let sessionPath = path.resolve(`session/${senderNum}`)
    if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true })
    let { state, saveCreds } = await baileys.useMultiFileAuthState(sessionPath)

    const client = await clientsConfig({
        logger: pino({ level: "silent" }),
        printQRInTerminal: false,
        version: [2, 3000, 1033846690],
        browser: ["Linux", "Chrome", ""],
        auth: {
            creds: state.creds,
            keys: baileys.makeCacheableSignalKeyStore(
                state.keys,
                pino().child({ level: "silent" })
            ),
        },
        generateHighQualityLinkPreview: true,
        shouldIgnoreJid: jid =>
            jid.endsWith("@newsletter") || jid.includes("broadcast"),
    })

    let slect = (s) => `\`CLONE BOT STATUS\`
- connecting ${s === "connecting" ? "⬅️" : ""}
- online ${s === "online" ? "⬅️" : ""}
- closed ${s === "closed" ? "⬅️" : ""}`
    let msj = await sock.sendMessage(
        m.chat,
        { text: slect("connecting") },
        { quoted: m }
    )

    client.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
        if (connection === "connecting") {
            cloneStatus[senderNum] = "connecting"
            await sock.relayMessage(m.chat, {
                protocolMessage: {
                    key: msj.key,
                    type: 14,
                    editedMessage: { conversation: slect("connecting") }
                }
            }, {})
        }
        if (connection === "open") {
            cloneStatus[senderNum] = "online"
            await sock.relayMessage(m.chat, {
                protocolMessage: {
                    key: msj.key,
                    type: 14,
                    editedMessage: { conversation: slect("online") }
                }
            }, {})
        }
        if (connection === "close") {
            let reason = lastDisconnect?.error?.output
            if (reason !== baileys.DisconnectReason.loggedOut) {
                setTimeout(() => startCloneBot(sender, sock, m), 5000)
            } else {
                cloneStatus[senderNum] = "closed"
                await sock.relayMessage(m.chat, {
                    protocolMessage: {
                        key: msj.key,
                        type: 14,
                        editedMessage: { conversation: slect("closed") }
                    }
                }, {})
                try { client.ws.close() } catch {}
                if (fs.existsSync(sessionPath)) {
                    fs.rmSync(sessionPath, { recursive: true, force: true })
                }
            }
        }
    })

    if (!client.authState.creds.registered) {
        let ph = sender.replace(/[^0-9]/g, "")
        await baileys.delay(3000)
        let code = await client.requestPairingCode(ph, "SHINABOT")
        await m.reply(`Pairing Code: ${code}`)
    }

    client.ev.on("messages.upsert", async (chatUpdate) => {
        try {
            let mek = chatUpdate.messages[0]
            let m = await smsg(client, mek)
            if (!m.body) return
            if (m.body === ".status") {
                let botNum = client.user.id.split(":")[0]
                let state = cloneStatus[botNum]
                //if (!state) {
                //    return m.reply("gunakan .jadibot dulu")
                //}
                let text = `\`U ARE CLONE STATUS\`
- connecting ${state === "connecting" ? "⬅️" : ""}
- online ${state === "online" ? "⬅️" : ""}
- closed ${state === "closed" ? "⬅️" : ""}`

                return m.reply(text)
            }
            if (set.self && ![m.owner, client.decodeJid(client.user.id)].includes(m.sender)) return
            await db.main(m)
            await require("#/case")(client, m, mek, db)
            await require("#declare/Print")(m, client)
        } catch (err) {
            console.log(err)
        }
    })

    client.ev.on("creds.update", saveCreds)
}

async function stopCloneBot(sender) {
    let senderNum = sender.replace(/\D/g, "")
    let sessionPath = path.resolve(`session/${senderNum}`)
    if (!fs.existsSync(sessionPath)) return false
    await baileys.delay(500)
    fs.rmSync(sessionPath, { recursive: true, force: true })
    delete cloneStatus[senderNum]
    return true
}

function listCloneBots() {
    let sessionDir = path.resolve("session")
    if (!fs.existsSync(sessionDir)) return "no clone bot."
    let list = fs.readdirSync(sessionDir).filter(x => !isNaN(x) && Number.isInteger(+x))
    return list.length
        ? "bot list:\n" + list.map(x => `- wa.me/${x}?text=.menu`).join("\n")
        : "no clone bot."
}

module.exports = {
    startCloneBot,
    stopCloneBot,
    listCloneBots
}
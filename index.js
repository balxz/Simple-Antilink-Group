require("module-alias/register")
require("#src/configs");
(async () => {
    const path = require("node:path")
    const pino = require("pino")
    const Database = require("#declare/Database")
    global.db = new Database("database.json")
    await db.init()
    const { clientsConfig, smsg } = require("#src/simple")
    const { tggl, jam } = require("#declare/Func")

    async function clientstart() {
        let { state, saveCreds } = await bail.useMultiFileAuthState(pair.sesi)
        global.clients = await clientsConfig({
            logger: pino({
                level: "silent"
            }),
            printQRInTerminal: !pair.isPair,
            version: [2, 3000, 1033846690],
            browser: ["Linux", "Chrome", ""],
            auth: {
                creds: state.creds,
                keys: bail.makeCacheableSignalKeyStore(
                    state.keys,
                    pino().child({
                        level: "silent",
                        stream: "store"
                    })
                )
            },
            generateHighQualityLinkPreview: true,
            shouldIgnoreJid: (jid) => {
                jid.endsWith("@newsletter") || jid.includes("broadcast")
            }
        })

        if (pair.isPair && !clients.authState.creds.registered) {
            let ph = pair.no.replace(/[^0-9]/g, "")
            await bail.delay(3000)
            let code = await clients.requestPairingCode(ph, "AAAAAAAA")
            code = code?.match(/.{1,4}/g)?.join("-") || code
            let tx = "— Pairing Request\n"
            tx += ` ◦ ✧ owner: ${owner.name}\n`
            tx += ` ◦ ✧ hour: ${jam()}\n`
            tx += ` ◦ ✧ days: ${tggl()}\n`
            tx += `${new Date()}\n`
            tx += `Your Pairing Code ${code}`
            console.log(tx)
        }

        clients.ev.on("messages.upsert", async chatUpdate => {
            try {
                let mek = chatUpdate.messages[0]
                global.m = await smsg(clients, mek)
                if (set.self && ![m.owner, clients.decodeJid(clients.user.id)].includes(m.sender)) return
                await db.main(m)
                // let mde   = db.list().bot?.mode
                // let isCmd = (m.body || "").trim().startsWith(".")
                // if (mde === "grouponly" && !m.isGroup && isCmd) {
                //     let user = db.list().user[m.sender]
                //     let last = user.skip
                //     if (last && (Date.now() - Number(last)) < 9 * 60 * 60 * 1000) return
                //     await db.update("user", m.sender, { skip: String(Date.now()) })
                //     await m.reply("maaf kak, saat ini fitur hanya dapat di gunakan di group")
                //     return
                // }
                // if (db.list().user[m.sender]?.skip) {
                //     let user = db.list().user[m.sender]
                //     if (Date.now() - Number(user.skip) >= 9 * 60 * 60 * 1000) {
                //         await db.update("user", m.sender, { skip: "" })
                //     }
                // }
                await require("./case")(clients, m, mek, db)
                await require("#declare/Print")(m, clients)
            } catch (err) {
                console.log(err)
            }
        })

        clients.ev.on("connection.update", async update => {
            let { connection, lastDisconnect } = update
            if (connection === "close") {
                let reason = lastDisconnect?.error?.output
                console.log("[ ✧ ] connection close", reason)
                if (reason !== bail.DisconnectReason.loggedOut) {
                    console.log("[ ✩ ] restart")
                    setTimeout(clientstart, 5000)
                } else {
                    console.log("device logout, please request pairing again.")
                }
            } else if (connection === "open") {
                console.log("[ ✧ ] — connected")
                let gcny = (await clients.groupFetchAllParticipating().catch(() => ({}))) || {}
                for (let id in gcny) {
                    clients.chats[id] = await gcny[id]
                }
            } else if (connection === "connecting") {
                console.log("[ ❀ ] — connecting")
            }
        })

        clients.ev.on("group-participants.update", async (u) => {
            let id = u.id
            let grp = db.get("group", id)
            if (!grp || !grp.gc?.welc) return
        
            let user = u.participants[0].phoneNumber === undefined ? clients.getJid(u.participants[0].id) : clients.getJid(u.author)
            // console.log(u)
            // console.log("usr \n" + user)
            let tag = `@${user?.split("@")[0]}`
            if (!clients.chats[id]) {
                try {
                    clients.chats[id] = await clients.groupMetadata(id)
                } catch {
                    return console.log(`metadata grup ${id} not found`)
                }
            }
        
            let desk = clients.chats[id].desc || ""
            let subjec = clients.chats[id].subject || ""
            let msg
        
            if (u.action === "add") msg = grp.set?.welcome
            if (u.action === "remove") msg = grp.set?.left
            if (!msg) return
        
            msg = msg.replace(/@user/g, tag)
            msg = msg.replace(/@desc/g, desk)
            msg = msg.replace(/@subject/g, subjec)
        
             await clients.sendMessage(id, {
                 text: msg,
                 contextInfo: {
                     mentionedJid: [user],
                     forwardingScore: 999,
                     isForwarded: true,
                     externalAdReply: {
                         title: u.action === "add" ? "── W E L C O M E ──" : "── B Y E ──",
                         thumbnailUrl: "https://files.catbox.moe/br41g5.jpg",
                         sourceUrl: "",
                         mediaType: 1,
                         showAdAttribution: true,
                         renderLargerThumbnail: true
                     }
                 }
             })
        })
        
        clients.ev.on("creds.update", saveCreds)
        setInterval(async () => {
            await db.save()
        }, 2000)

        setInterval(() => {
            let mem = process.memoryUsage().rss / 1024 / 1024
            if (mem > 250) {
                console.log(`memory usage ${mem}MB - restarting...`)
                process.exit(1)
            }
        }, 60_000)
    }
    clientstart()
})()
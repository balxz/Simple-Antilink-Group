/**
     * Copyright © 2025 [ balxzzy ]
     *
     * All rights reserved. This source code is the property of [ Shiina Team ].
     * Unauthorized copying, distribution, modification, or use of this file,
     * via any medium, is strictly prohibited without prior written permission.
     *
     * This software is protected under international copyright laws.
     *
     * Contact: [ pa424013@gmail.com ]
     * GitHub: https://github.com/balxz
     * Official: https://balxzzy.web.id
     * Support: https://t.me/sh_team1
 */
require("#src/configs")
const { 
    imageToWebp,
    videoToWebp,
    writeExifImg,
    writeExifVid,
    addExif
} = require("#src/exif")

exports.clientsConfig = async (opsi) => {
    let clients = bail.makeWASocket(opsi)
    clients.chats = {}

    clients.decodeJid = (jid) => {
        if (!jid) return jid
        if (/:\d+@/gi.test(jid)) {
            let decode = bail.jidDecode(jid) || {}
            return decode.user && decode.server ? decode.user + "@" + decode.server : jid
        } else return jid
    }

    clients.ev.on("group-participants.update", async ({
        id
    }) => {
        if (!id || id === "status@broadcast") return
        try {
            clients.chats[id] = await clients.groupMetadata(id)
            await new Promise(resolve => setTimeout(resolve, 500))
        } catch (e) {
            console.error(`${id} — ${e}`)
        }
    })

    clients.ev.on("groups.update", async (updates) => {
        for (let update of updates) {
            let id = update.id
            if (!id || id === "status@broadcast" || !id.endsWith("@g.us")) continue
            try {
                clients.chats[id] = await clients.groupMetadata(id)
                await new Promise(resolve => setTimeout(resolve, 500))
            } catch (err) {
                console.error(`${id} — ${err}`)
            }
        }
    })

    clients.getJid = (sender) => {
        if (!clients.isLid) clients.isLid = {}
        if (clients.isLid[sender]) return clients.isLid[sender]
        if (!sender.endsWith('@lid')) return sender

        for (const chat of Object.values(clients.chats)) {
            if (!chat?.participants) continue
            let user = chat.participants.find(p => p.lid === sender || p.id === sender)
            if (user) {
                clients.isLid[sender] = user?.phoneNumber || user?.id
                return clients.isLid[sender]
            }
        }

        return sender
    }
    
    clients.sendImageAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? 
            path : /^data:.*?\/.*?;base64,/i.test(path) ?
            Buffer.from(path.split`, `[1], 'base64') : /^https?:\/\//.test(path) ?
            await (await getBuffer(path)) : fs.existsSync(path) ? 
            fs.readFileSync(path) : Buffer.alloc(0)
        
        let buffer
        if (options && (options.packname || options.author)) {
            buffer = await writeExifImg(buff, options)
        } else {
            buffer = await addExif(buff)
        }
        
        await clients.sendMessage(jid, { 
            sticker: { url: buffer }, 
            ...options }, { quoted })
        return buffer
    }
    
    clients.sendVideoAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? 
            path : /^data:.*?\/.*?;base64,/i.test(path) ?
            Buffer.from(path.split`, `[1], 'base64') : /^https?:\/\//.test(path) ?
            await (await getBuffer(path)) : fs.existsSync(path) ? 
            fs.readFileSync(path) : Buffer.alloc(0)
        
        let buffer
        if (options && (options.packname || options.author)) {
            buffer = await writeExifVid(buff, options)
        } else {
            buffer = await videoToWebp(buff)
        }
        
        await clients.sendMessage(jid, { 
            sticker: { url: buffer }, 
            ...options }, { quoted })
        return buffer
    }

    Object.defineProperty(clients, "name", {
        value: "WASocket",
        configurable: true,
    })
    return clients
}

exports.smsg = async (clients, m) => {
    if (!m) return m
    let M = bail.proto.WebMessageInfo

    if (m.key) {
        m.id = m.key.id
        m.from = m.key.remoteJid.startsWith("status") ? bail.jidNormalizedUser(m.key?.participant || m.participant) : bail.jidNormalizedUser(m.key.remoteJid)
        m.isBaileys = m.id.startsWith("3EB0")
        //m.chat = clients.getJid(bail.jidNormalizedUser(m.key.remoteJid))
        m.chat = clients?.getJid(m.key?.remoteJidAlt?.endsWith("@s.whatsapp.net") ? m.key.remoteJidAlt : m.key?.remoteJid)
        m.owner = clients.getJid(bail.jidNormalizedUser(owner.no[0] + "@s.whatsapp.net"))
        m.fromMe = m.key.fromMe
        m.isGroup = m.chat.endsWith("@g.us")
        //m.sender = clients.decodeJid(m.fromMe ? clients.user.id : (m.isGroup ? m.key.participant : m.key.remoteJid))
        m.sender = clients.getJid(bail.jidNormalizedUser(m.key.participantAlt || m.key.participantPn || m.key.participant || m.chat))
        //m.sender = clients?.getJid(m.key?.participantAlt || m.participant || m.key?.participant || m.chat) 
    }

    if (m.message) {
        let cht = clients.chats[m.key.remoteJid] || {}
        let parti = (cht?.participants || []).reduce((acc, p) => {
            acc[p.id] = p.phoneNumber
            return acc
        }, {})

        m.mtype = bail.getContentType(m.message)
        m.msg =
            m.mtype == "viewOnceMessage" ?
            m.message[m.mtype].message[bail.getContentType(m.message[m.mtype].message)] :
            m.message[m.mtype]

        m.body =
            m.message.conversation ||
            m.msg?.text ||
            m?.text
        let quoted = (m.quoted = m.msg?.contextInfo?.quotedMessage || null)

        m.mentionedJid = m.isGroup ? (m.msg?.contextInfo?.mentionedJid || []).map(id => parti[id] || id).filter(Boolean) : []

        if (m.quoted) {
            let type = bail.getContentType(quoted)
            m.quoted = m.quoted[type]
            if (["productMessage"].includes(type)) {
                type = bail.getContentType(m.quoted)
                m.quoted = m.quoted[type]
            }
            if (typeof m.quoted === "string") m.quoted = {
                text: m.quoted
            }

            if (m && m.quoted) {
                m.quoted.key = {
                    remoteJid: m.msg?.contextInfo?.remoteJid || m.from,
                    participant: bail.jidNormalizedUser(m.msg?.contextInfo?.participant),
                    fromMe: bail.areJidsSameUser(
                        bail.jidNormalizedUser(m.msg?.contextInfo?.participant),
                        bail.jidNormalizedUser(clients?.user?.id)
                    ),
                    id: m.msg?.contextInfo?.stanzaId
                }
            }
            if (m.quoted) m.quoted.mtype = type
            if (m.quoted && m.quoted.key) {
                m.quoted.from = /g\.us|status/.test(m.msg?.contextInfo?.remoteJid) ?
                    m.quoted.key.participant :
                    m.quoted.key.remoteJid
                m.quoted.id = m.msg?.contextInfo?.stanzaId
                m.quoted.chat = m.msg?.contextInfo?.remoteJid || m.chat

                if (m.quoted.id) {
                    m.quoted.isBaileys = m.quoted.id.startsWith("3EB0")
                }

                m.quoted.sender = clients.decodeJid(m.msg?.contextInfo?.participant)
                m.quoted.fromMe = m.quoted.sender === clients.user?.id
                m.quoted.text =
                    m.quoted.text ||
                    m.quoted.caption ||
                    m.quoted.conversation ||
                    m.quoted.contentText ||
                    m.quoted.selectedDisplayText ||
                    m.quoted.title ||
                    ""
                m.quoted.mentionedJid = m.msg?.contextInfo?.mentionedJid || []
                m.quoted.fakeObj = M.fromObject({
                    key: {
                        remoteJid: m.quoted.chat,
                        fromMe: m.quoted.fromMe,
                        id: m.quoted.id
                    },
                    message: quoted,
                    ...(m.isGroup ? {
                        participant: m.quoted.sender
                    } : {})
                })

                m.quoted.download = () => downloadMediaMessage(m.quoted)
            }
        }
    }

    m.reply = async (text, options = {}) => {
        if (typeof text !== "string") text = String(text || "")
        return clients.sendMessage(m.chat, {
            text,
            mentions: [m.sender, m?.quoted?.sender || ""],
            contextInfo: {
                mentionedJid: [m.sender, m?.quoted?.sender || ""],
                forwardingScore: 999,
                isForwarded: true
            },
            ...options
        }, {
            quoted: m,
            ephemeralExpiration: m.expiration | 0,
            ...options
        })
    }

    m.copy = () => exports.smsg(clients, M.fromObject(M.toObject(m)))

    m.react = (e, key = m.key) => {
        clients.sendMessage(m.chat, {
            react: {
                text: e,
                key: key
            }
        })
    }

    m.detect = (t1, t2) => {
        return m.sender.startsWith("62") ? t1 : t2
    }

    return m
}

async function downloadMediaMessage(message) {
    let mime = (message.msg || message).mimetype || ""
    let messageType = message.mtype ?
        message.mtype.replace(/Message/gi, "") :
        mime.split("/")[0]
    const stream = await bail.downloadContentFromMessage(message, messageType)
    let buffer = Buffer.from([])
    for await (let chunk of stream) {
        buffer = Buffer.concat([buffer, chunk])
    }
    return buffer
}
let f = require.resolve(__filename)
fs.watchFile(f, () => {
    fs.unwatchFile(f)
    console.log(`~> UPDATE [ 🪷 ] ${f}`)
    delete require.cache[f]
    require(f)
})
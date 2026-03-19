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
const util = require("util")
const { exec } = require("child_process")
const fs = require("node:fs")
const { startCloneBot, stopCloneBot, listCloneBots } = require("#src/clone")

module.exports = async (clients, m, mek, db) => {
    try {
        let is = await require("#declare/Prehandler").is(m, clients)
        let body =
            (m?.mtype === "conversation"
                ? m?.message?.conversation
                : m?.mtype === "imageMessage"
                ? m?.message?.imageMessage?.caption
                : m?.mtype === "videoMessage"
                ? m?.message?.videoMessage?.caption
                : m?.mtype === "extendedTextMessage"
                ? m?.message?.extendedTextMessage?.text
                : "") || ""

        let isCmd = false
        let cmd = ""
        let args = []
        let text = ""
        let uPrfx = ""

        if (set.prefix && Array.isArray(set.prefix)) {
            uPrfx = set.prefix.find(p => body.startsWith(p))
            if (uPrfx) {
                isCmd = true
                let sliced = body.slice(uPrfx.length).trim()
                cmd = sliced.split(/ +/)[0]?.toLowerCase() || ""
                args = sliced.split(/ +/).slice(1)
                text = args.join(" ")
            }
        } else if (body) {
            isCmd = true
            cmd = body.trim().split(/ +/)[0]?.toLowerCase() || ""
            args = body.trim().split(/ +/).slice(1)
            text = args.join(" ")
        }

        switch (cmd) {
        
            case "menu": case "help": {
                let a = Func.menu()
                let abcd = `*乂 ɪ ɴ ғ ᴏ  ᴜ s ᴇ ʀ*\n`
                abcd += `> *name : ${m.pushName.toLowerCase() || "-"}*\n`
                abcd += `> *number : ${"0" + m.sender.split("@")[0].slice(2)}*\n`
                abcd += `*乂 ᴛ ᴏ ᴅ ᴀ ʏ*\n`
                abcd += `> *hour : ${Func.jam()} WIB*\n`
                abcd += `> *days : ${Func.tggl()}*\n`
                abcd += `> *runtime : ${Func.runtime(start)}*\n`
                abcd += `─────`.repeat(4)
                abcd += "\n*乂 ᴍ ᴇ ɴ ᴜ  ᴀ ʟ ʟ*\n"
                for (let k in a) {
                    let xStr = "abcdefghijklmnopqrstuvwxyz1234567890".split("")
                    let yStr = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘqʀꜱᴛᴜᴠᴡxʏᴢ1234567890".split("")
                    let small = k.toLowerCase().split("").map(v => {
                        let i = xStr.indexOf(v)
                        return i !== -1 ? yStr[i] : v
                    }).join("")
                    abcd += `*— ${small}*\n`
                    abcd += a[k].map(x => `> 々 *${uPrfx+x.name}*${x.desc ? ` (${x.desc})` : ""}`).join("\n") + `\n\n`
                }
                abcd += new Date()
                await m.reply(abcd)
            }
            break
        
            /** ── clone bot ── **/
            case "jadibot": // @clone
            case "clone": {
                if (!text) {
                    return m.reply("enter number without spaces, + or -\nexample 628123456789")
                }
                let number = text.replace(/[^0-9]/g, "")
                if (number.length < 8) {
                    return m.reply("invalid number")
                }
                await startCloneBot(number, clients, m)
            }
            break
            /** ── end clone bot ── **/
            
            
            /** ── stop clone ── **/
            case "stopjadibot": // @clone
            case "stopclone": {
                if (!text) {
                    return m.reply("enter number\nexample 628123456789")
                }
                let number = text.replace(/[^0-9]/g, "")
                let stopped = await stopCloneBot(number)
                if (!stopped) {
                    return m.reply("clone bot not running")
                }
                m.reply("clone bot stopped")
            }
            break
            /** ── end stop clone ── **/
            
            
            /** ── list clone ── **/
            case "listjadibot": // @clone
            case "listclone": {
                let list = listCloneBots()
                m.reply(list)
            }
            break
            /** ── end list clone ── **/
            
            
        
            /** ── upch ── **/
            case "upch": { // @owner
                if (!is.owner) return m.reply("this command can only be used by the owner.")
                if (!m.quoted) return m.reply("reply audio nya")
                let isMp3 = m.quoted.mtype
                if (isMp3 !== "audioMessage") return m.reply("type harus audio")
                await clients.sendMessage(set.idch, { audio: await m.quoted.download() }, { quoted: m })
                await m.reply("successful audio sent to ch\n" + set.idch)
             break 
            }
            /** ── end upch ── **/
            
            
            
            
            /** ── sticker── **/
            case "s": case "sticker": { // @tools
                if (!m.quoted) return m.reply(`reply image/video`)
                let mime = (m.quoted.msg || m.quoted).mimetype || ""
                if (/image/.test(mime)) {
                    let media = await m.quoted.download()
                    let encmedia = await clients.sendImageAsSticker(m.chat, media, m, {
                        packname: "bàlzz",
                        author: "Shiina-WaBot",
                    })
                    await fs.unlinkSync(encmedia)
            } else if (/video/.test(mime)) {
                    if ((m.quoted?.msg || m.quoted)?.seconds > 10) return m.reply("durasi maksimal 10 detik")
                        let media = await m.quoted.download()
                        let encmedia = await clients.sendVideoAsSticker(m.chat, media, m, {
                            packname: "bàlzz",
                            author: "Shiina-WaBot",
                        })
                    await fs.unlinkSync(encmedia)
            } else {
                    return m.reply("reply image/video")
            }
             break
            }
            /** ── end sticker ── **/
            
            
            
            
            /** ── settings ── **/
            case "set": { // @group
                if (!is.group) return m.reply("this command can only be used in group.")
                if (!is.admin) return m.reply("this command can only be used by admin.")
                let groupDb = db.list().group[m.chat]
                let [key, ...rest] = text.split(" ")
                let value = rest.join(" ").trim()
                if (!key) return m.reply(
                    `> USING EXAMPLE:\n` +
                    `.set antilink on/off\n` +
                    `.set welcome on/off\n` +
                    `.set welcome <teks>\n` +
                    `.set bye <text>`
                )
            
                switch (key.toLowerCase()) {
                    case "antilink": {
                        if (!["on", "off"].includes(value)) return m.reply("select one: on / off")
                        groupDb.gc.antilink = value === "on"
                        m.reply(`antilink ${value === "on" ? "diaktifkan" : "dinonaktifkan"}`)
                        break
                    }
            
                    case "welcome": {
                        if (!value) return m.reply("teksnya mana?\n\ncontoh:\n.set welcome Halo @user, selamat datang di @subject")
                        if (["on", "off"].includes(value)) {
                            groupDb.gc.welc = value === "on"
                            m.reply(`welcome ${value === "on" ? "diaktifkan" : "dinonaktifkan"}`)
                        } else {
                            groupDb.set.welcome = value
                            m.reply("teks welcome berhasil disimpan.")
                        }
                        break
                    }
            
                    case "bye": {
                        if (!value) return m.reply("teksnya mana?\n\ncontoh:\n.set bye selamat tinggal, @user, di grup @subject\njanlupa bawa gorengan ya")
                        groupDb.set.left = value
                        m.reply("teks bye berhasil disimpan.")
                        break
                    }
            
                    default:
                        m.reply("key tidak dikenal. gunakan: antilink / welcome / bye")
                }
                break
            }
            /** ── end settings ── **/
            
            
            

            /** ── kick ── **/
            case "kick": case "mmk": { // @group
                if (!is.group) return m.reply("this command can only be used in group.")
                if (!is.admin) return m.reply("this command can only be used by admin.")
                if (!is.botadmin) return m.reply("this command can only be used in bot admin.")
                if (!m.mentionedJid.length && !m.quoted) return m.reply("> contoh: .kick @tag / .kick 628xxxx")
                let users = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"
        await clients.groupParticipantsUpdate(m.chat, [users], "remove").then(y => m.reply("berhasil mengeluarkan hama"))
             break
            }
            
            /** ── eval ── **/
            case "ev": { // @owner @eval
                if (!is.owner) return m.reply("this command can only be used by the owner.")
                let duh = body.slice(body.indexOf(cmd) + cmd.length).trim() || "return m"
                try {
                    let evaled = await eval(`(async () => { ${duh} })()`)
                    if (typeof evaled !== "string") evaled = util.inspect(evaled)
                    await m.reply(evaled)
                } catch (err) {
                    await m.reply(String(err))
                }
                break
            }
            /** ── end eval ── **/
            
            
            
            
            /** ── exec ── **/
            case "exc": { // @owner @exec
                if (!is.owner) return m.reply("this command can only be used by the owner.")
                let execCmd = body.slice(body.indexOf(cmd) + cmd.length).trim() || "ls"
                exec(execCmd, async (err, stdout, stderr) => {
                    if (err) return m.reply(stderr || err.message)
                    if (stdout) return m.reply(stdout.trim())
                    return m.reply("no output")
                })
                break
            }
            /** ── end exec ── **/
            
            
            
        default: {
            
                /**  — antilink —  **/
                let pttrn = require("#declare/Patterns")
                let chtny = db.get("group", m.chat)
                if (chtny && chtny.gc && chtny.gc.antilink) {
                  let hit = pttrn.some(y => y.test(body.replace(/[\u0000-\u001F\u200E\u200F\u202A-\u202E]/g, "")))
                  if (hit) {
                    if (is.botadmin) {
                      await clients.sendMessage(m.chat, { delete: m.key })
                      await clients.sendMessage(m.chat,  { text: "💢 admin melarang user mengirim link di group ini" }, { quoted: { key: { participant: m.sender, remoteJid: m.sender, id: m.id }, message: { conversation: "~Hidden Links~" }}})
                    }
                  }
                }
                break
                /** ── end antilink ── **/
                
                
                
                
            }
        }
    } catch (e) {
        console.error(e)
        let ppk = "乂 NEW ERROR\n"
        ppk += "> file: " + __filename + "\n"
        ppk += "> sender: " + m?.sender + "\n"
        ppk += "> from: " + m?.chat + "\n\n"
        ppk += "[ ERROR LOGS ]\n"
        ppk += "```" + (e?.stack || e) + "```" + "\n\n"
        ppk += "━".repeat(27)
        await clients.sendMessage(m.chat, { text: ppk }, { quoted: m })
    }
}

let f = require.resolve(__filename)
fs.watchFile(f, () => {
    fs.unwatchFile(f)
    console.log("~> UPDATE [ 🪷 ] " + f)
    delete require.cache[f]
    require(f)
})

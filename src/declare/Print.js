/**
     * Copyright © 2025 [ balxzzy ]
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
const chalk = require("chalk")
const moment = require("moment")

module.exports = async (m, clients) => {
    if (!m.message) return
    let isGroup = m.isGroup
    let groupInfo = {}
    if (isGroup) {
        try {
            groupInfo = await clients.groupMetadata(m.chat)
        } catch {}
    }

    let th = isGroup ? {a: chalk.hex("#FF6B8B"), b: chalk.hex("#60D7A9"), c: chalk.hex("#FFFFFF")} : {a: chalk.hex("#7BB0FF"), b: chalk.hex("#FF9E6D"), c: chalk.hex("#FFFFFF")}
    let time = moment().format("YYYY-MM-DD HH:mm:ss")
    let gName = groupInfo.subject || "-"
    let cId = isGroup ? groupInfo.id || "-" : m.chat
    let uName = m.pushName || "-"
    let uNum = m.sender ? "0" + m.sender.split("@")[0].slice(2) : "-"
    let type = m.mtype || "-"
    let body = m.body || "-"

    console.log(th.a("──".repeat(20)) + "\n" + th.c(time) + "\n" + th.a("〆 ") + th.b("Group ") + th.c(gName) + "\n" + th.a("〆 ") + th.b("Chat  ") + th.c(cId) + "\n" + th.a("〆 ") + th.b("User  ") + th.c(uName) + "\n" + th.a("〆 ") + th.b("Number   ") + th.c(uNum) + "\n" + th.a("〆 ") + th.b("Type  ") + th.c(type) + "\n" + th.a("く—X MESSAGE X—ゝ") + "\n" + th.c(body) + "\n" + th.a("──".repeat(20)) + "\n")
}

let f = require.resolve(__filename)

if (global.fs) {
    fs.watchFile(f, () => {
        fs.unwatchFile(f)
        console.log("update " + f)
        delete require.cache[f]
        require(f)
    })
}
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

global.owner = {
   no: ["6281276400345"],
   name: "balxzzy"
}

global.set = {
    prefix: ["."], // prefix: false — no prefix
    idch: "120363405298361197@newsletter", // buat upch
    self: false // true self
}


global.pair = {
    no: "84815306890",
    isPair: true, // false qr code
    sesi: "session" 
}

/** ━━━━━━━━━━━━━━━━━━━━━━━━━ **/
/** assign to global **/
global.fs = require("node:fs")
global.axios = require("axios")
global.chalk = require("chalk")
global.bail = require("baileys")
global.start = Date.now()
global.Func = require("#declare/Func")

let f = require.resolve(__filename)
fs.watchFile(f, () => {
    fs.unwatchFile(f)
    console.log(`~> UPDATE [ 🍂 ] ${f}`)
    delete require.cache[f]
    require(f)
})
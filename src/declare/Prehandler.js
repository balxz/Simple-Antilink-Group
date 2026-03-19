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
const fs = require("node:fs")

class Access {
  static async is(m, clients) {
    if (!m.message) return
    let bbi = m.isGroup && clients.chats && clients.chats[m.chat]

    return {
      owner: !!(m.owner.includes(m.sender) && clients.decodeJid(clients.user.id)), // own
      group: m.isGroup, // gc
      private: !m.isGroup, // pv
      admin: m.isGroup ? bbi?.participants?.some(v => v.admin && v.phoneNumber === m.sender) : false, // adm
      botadmin: m.isGroup ? bbi?.participants?.some(v => v.admin && v.phoneNumber === clients.decodeJid(clients.user.id.split(":")[0] + "@s.whatsapp.net")) : false // bot adm
    }
  }
}

module.exports = Access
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
const fs = require("node:fs")
const path = require("node:path")

class Func {
  static tggl() {
    return new Date().toLocaleDateString("id-ID", {
      timeZone: "Asia/Makassar",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  static jam() {
    return new Date().toLocaleTimeString("id-ID", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })
  }

  static menu() {
    let cmd = {}
    let buf = []
    let file = fs.readFileSync(process.cwd() + "/case.js", "utf8")

    for (let line of file.split("\n")) {
      let c = line.trim()
      let m = c.match(/^case\s+["']?([^"']+)["']?:/)
      if (m) buf.push(m[1])

      let tags = [...c.matchAll(/\/\/\s*@(\w+)(?:\s+(.*))?/g)]
      for (let [_, tag, desc] of tags) {
        if (buf.length) {
          tag = tag.toLowerCase()
          desc = desc?.replace(/^(@|\/\/\s*@)/, "").trim()
          cmd[tag] = (cmd[tag] || []).concat(buf.map(x => ({ name: x, desc })))
          buf = []
        }
      }

      if (c.includes("{") && !tags.length && buf.length) buf = []
    }

    return cmd
  }


  static runtime(start) {
    const ms = Date.now() - start
    const days = Math.floor(ms / (1000 * 60 * 60 * 24))
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24)
    const minutes = Math.floor((ms / (1000 * 60)) % 60)
    const seconds = Math.floor((ms / 1000) % 60)

    if (days > 0) return `${days}d ${hours}h ${minutes}m ${seconds}s`
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`
    if (minutes > 0) return `${minutes}m ${seconds}s`
    return `${seconds}s`
  }
}

module.exports = Func
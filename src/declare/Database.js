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

const fs = require("node:fs")
const path = require("node:path")

class Database {
    #data
    constructor(filename) {
        this.databaseFile = path.join(".", filename)
        this.#data = {}
    }

    default = () => {
        return {
            group: {},
            user: {},
            bot: {
                mode: "grouponly"
            },
        }
    }

    init = async () => {
        const data = await this.read()
        this.#data = { ...this.default(), ...data }
        return this.#data
    }

    read = async () => {
        if (fs.existsSync(this.databaseFile)) {
            const data = fs.readFileSync(this.databaseFile)
            return JSON.parse(data)
        } else {
            return this.default()
        }
    }

    save = async () => {
        const jsonData = JSON.stringify(this.#data, null, 2)
        fs.writeFileSync(this.databaseFile, jsonData)
    }

    add = async (type, id, newData) => {
        if (!this.#data[type]) return `Data *${type}* tidak ditemukan.`
        if (!this.#data[type][id]) {
            this.#data[type][id] = newData
        }
        await this.save()
        return this.#data[type][id]
    }

    delete = async (type, id) => {
        if (this.#data[type] && this.#data[type][id]) {
            delete this.#data[type][id]
            await this.save()
            return true
        } else {
            return false
        }
    }

    get = (type, id) => {
        if (this.#data[type] && this.#data[type][id]) {
            return this.#data[type][id]
        } else {
            return null
        }
    }

    update = async (type, id, newData) => {
        if (!this.#data[type]) return
        if (!this.#data[type][id]) this.#data[type][id] = {}
        this.#data[type][id] = { ...this.#data[type][id], ...newData }
        await this.save()
    }

    main = async (m) => {
        await this.read()
        if (m.sender?.startsWith("@lid") || m.sender?.includes("@newsletter")) return

        if (m.isGroup) {
            await this.add("group", m.chat, {
                gc: { 
                    welc: false, 
                    antilink: false 
                },
                set: { 
                    welcome: "welcome @user", 
                    left: "bye @user" 
                }
            })
        }
        await this.add("user", m.sender, {
                skip: ""
            })
        await this.save()
        return this.list()
    }

    list = () => {
        return this.#data
    }
}

module.exports = Database
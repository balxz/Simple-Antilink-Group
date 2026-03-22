# Simple Antilink Group

A simple yet powerful WhatsApp Group Management Bot built with Node.js using Baileys library. This bot provides essential group management features including anti-link protection, welcome messages, sticker creation, and clone bot functionality.

---

## Features

### Group Management
- **Anti-Link Protection**: Automatically delete messages containing links in groups
- **Welcome Messages**: Customizable welcome messages for new members
- **Goodbye Messages**: Send custom messages when members leave
- **Member Kick**: Remove members from the group with bot admin privileges
- **Group Settings**: Easy configuration for group-specific features

### Bot Features
- **Clone Bot (Jadibot)**: Create WhatsApp clones for multiple numbers
- **Sticker Conversion**: Convert images and videos to WhatsApp stickers
- **Command System**: Flexible prefix-based command system
- **Auto-reload**: Automatic reload of command files on save
- **Error Logging**: Comprehensive error reporting and logging
- **Memory Management**: Automatic restart on high memory usage

### Owner Features
- **Eval Command**: Execute JavaScript code directly
- **Exec Command**: Run system commands
- **Audio Upload**: Send audio files to channel
- **Developer Tools**: Full access to bot internals

### User Features
- **Menu/Help**: Display all available commands
- **Info Display**: Show user info, current time, and bot runtime

---

## Menu

```javascript
*乂 ɪ ɴ ғ ᴏ  ᴜ s ᴇ ʀ*
> *name : ხ.*
> *number : 0888888888888*
*乂 ᴛ ᴏ ᴅ ᴀ ʏ*
> *hour : 17.22.48 WIB*
> *days : Minggu, 22 Maret 2026*
> *runtime : 1m 16s*
────────────────────
*乂 ᴍ ᴇ ɴ ᴜ  ᴀ ʟ ʟ*
*— ᴄʟᴏɴᴇ*
> 々 *jadibot*
> 々 *stopjadibot*
> 々 *listjadibot*

*— ᴏᴡɴᴇʀ*
> 々 *upch*
> 々 *ev* (eval)
> 々 *exc* (exec)

*— ᴛᴏᴏʟꜱ*
> 々 *s*

*— ɢʀᴏᴜᴘ*
> 々 *set*
> 々 *kick*

Sun Mar 22 2026 16:22:48 GMT+0700 (Western Indonesia Time)
```
---

## Message
```json
{
  key: {
    remoteJid: '120363429688486109294@g.us',
    remoteJidAlt: undefined,
    fromMe: false,
    id: 'AC2618CA192B4D03841F9E9F4ED250FA',
    participant: '1446388169798968@lid',
    participantAlt: '62812345678910@s.whatsapp.net',
    addressingMode: 'lid'
  },
  category: undefined,
  messageTimestamp: 1774171458,
  pushName: 'ხ.',
  broadcast: false,
  message: Message {
    conversation: 'ev return m',
    messageContextInfo: MessageContextInfo { threadId: [], messageSecret: [Uint8Array] }
  },
  id: 'AC2618CA192B4D03841F9E9F4ED250FA',
  from: '120363423816109294@g.us',
  isBaileys: false,
  chat: '120363423468109294@g.us',
  owner: '62812345678910@s.whatsapp.net',
  fromMe: false,
  isGroup: true,
  sender: '62812345678910@s.whatsapp.net',
  mtype: 'conversation',
  msg: 'ev return m',
  body: 'ev return m',
  quoted: null,
  mentionedJid: [],
  reply: [AsyncFunction (anonymous)],
  copy: [Function (anonymous)],
  react: [Function (anonymous)],
  detect: [Function (anonymous)]
}
```
---

## Installation

1. **Clone Repository**
   ```bash
   git clone https://github.com/balxz/Simple-Antilink-Group.git
   cd Simple-Antilink-Group

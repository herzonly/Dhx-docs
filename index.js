const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

const botFunctions = {
  'bot.sendMessage': {
    description: 'Send a text message or media with various options',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID to send message' },
      { name: 'textOrOptions', type: 'String|Object', desc: 'Text or options object with media' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.sendMessage(chatId, 'Hello World!');

await bot.sendMessage(chatId, {
  text: 'Hello with options',
  parse_mode: 'Markdown'
});

await bot.sendMessage(chatId, {
  photo: 'https://example.com/image.jpg',
  caption: 'Photo caption'
});`
  },
  'bot.reply': {
    description: 'Reply to a specific message',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'text', type: 'String', desc: 'Reply text' },
      { name: 'replyToMessageId', type: 'Number', desc: 'Message ID to reply (optional)' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.reply(chatId, 'Reply text', messageId);

await bot.reply(msg, 'Quick reply');

await bot.reply(chatId, 'Reply with options', null, {
  parse_mode: 'HTML'
});`
  },
  'bot.sendPhoto': {
    description: 'Send a photo to chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'photo', type: 'String|Buffer', desc: 'Photo URL, path, or buffer' },
      { name: 'options', type: 'Object', desc: 'Options with caption, parse_mode, etc' }
    ],
    example: `await bot.sendPhoto(chatId, 'https://example.com/photo.jpg');

await bot.sendPhoto(chatId, photoBuffer, {
  caption: 'Photo caption',
  parse_mode: 'Markdown'
});`
  },
  'bot.sendVideo': {
    description: 'Send a video to chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'video', type: 'String|Buffer', desc: 'Video URL, path, or buffer' },
      { name: 'options', type: 'Object', desc: 'Options with caption, parse_mode, etc' }
    ],
    example: `await bot.sendVideo(chatId, 'https://example.com/video.mp4');

await bot.sendVideo(chatId, videoBuffer, {
  caption: 'Video caption',
  supports_streaming: true
});`
  },
  'bot.sendAudio': {
    description: 'Send an audio file to chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'audio', type: 'String|Buffer', desc: 'Audio URL, path, or buffer' },
      { name: 'options', type: 'Object', desc: 'Options with caption, performer, title, etc' }
    ],
    example: `await bot.sendAudio(chatId, 'https://example.com/audio.mp3');

await bot.sendAudio(chatId, audioBuffer, {
  title: 'Song Title',
  performer: 'Artist Name'
});`
  },
  'bot.sendDocument': {
    description: 'Send a document file to chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'document', type: 'String|Buffer', desc: 'Document URL, path, or buffer' },
      { name: 'options', type: 'Object', desc: 'Options with filename, caption, etc' }
    ],
    example: `await bot.sendDocument(chatId, './file.pdf');

await bot.sendDocument(chatId, docBuffer, {
  filename: 'document.pdf',
  caption: 'Document caption'
});`
  },
  'bot.sendSticker': {
    description: 'Send a sticker to chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'sticker', type: 'String|Buffer', desc: 'Sticker URL, path, or buffer' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.sendSticker(chatId, 'https://example.com/sticker.webp');

await bot.sendSticker(chatId, stickerBuffer);`
  },
  'bot.sendFile': {
    description: 'Universal file sender with auto-detection of file type',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'file', type: 'String|Buffer|Object', desc: 'File URL, path, buffer, or config object' },
      { name: 'filename', type: 'String', desc: 'Filename (optional)' },
      { name: 'caption', type: 'String', desc: 'Caption (optional)' },
      { name: 'quoted', type: 'Object|Number', desc: 'Message to reply (optional)' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.sendFile(chatId, 'https://example.com/file.jpg');

await bot.sendFile(chatId, {
  file: './video.mp4',
  caption: 'Video caption',
  asDocument: false
});

await bot.sendFile(chatId, buffer, 'file.pdf', 'Caption', quotedMsg);`
  },
  'bot.sendFiles': {
    description: 'Send multiple files sequentially',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'files', type: 'Array', desc: 'Array of files (URLs, paths, buffers, or objects)' },
      { name: 'caption', type: 'String', desc: 'Caption for first file (optional)' },
      { name: 'quoted', type: 'Object|Number', desc: 'Message to reply (optional)' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.sendFiles(chatId, [
  'https://example.com/file1.jpg',
  'https://example.com/file2.jpg'
]);

await bot.sendFiles(chatId, [
  { file: './image.jpg', caption: 'First image' },
  { file: './video.mp4', caption: 'Video' }
]);`
  },
  'bot.sendButton': {
    description: 'Send message with inline keyboard buttons',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'options', type: 'Object', desc: 'Options with text, buttons, media, etc' }
    ],
    example: `await bot.sendButton(chatId, {
  text: 'Choose an option:',
  buttons: [
    [{ name: 'Button 1', id: 'btn1', type: 'callback' }],
    [{ name: 'URL', url: 'https://google.com', type: 'url' }]
  ]
});

await bot.sendButton(chatId, {
  text: 'With image',
  image: 'https://example.com/image.jpg',
  buttons: [
    [{ name: 'Like', id: 'like' }, { name: 'Share', id: 'share' }]
  ]
});`
  },
  'bot.sendKeyboard': {
    description: 'Send message with reply keyboard',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'options', type: 'Object', desc: 'Options with text, keyboard, media, etc' }
    ],
    example: `await bot.sendKeyboard(chatId, {
  text: 'Select an option:',
  keyboard: [
    ['Option 1', 'Option 2'],
    ['Option 3']
  ],
  resize_keyboard: true,
  one_time_keyboard: true
});`
  },
  'bot.removeKeyboard': {
    description: 'Remove reply keyboard',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'text', type: 'String', desc: 'Message text (default: "Keyboard removed")' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.removeKeyboard(chatId);

await bot.removeKeyboard(chatId, 'Keyboard has been removed', {
  selective: true
});`
  },
  'bot.sendValue': {
    description: 'Interactive question-answer flow with timeout support',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'questions', type: 'Array', desc: 'Array of question objects or strings' }
    ],
    example: `const responses = await bot.sendValue(chatId, [
  'What is your name?',
  'How old are you?',
  {
    text: 'What is your email?',
    timeout: 30000,
    timeout_msg: 'Time expired!',
    response: 'Thanks: \${ask}'
  }
]);`
  },
  'bot.sendList': {
    description: 'Send a message with keyboard list',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'text', type: 'String', desc: 'Message text' },
      { name: 'title', type: 'String', desc: 'List title' },
      { name: 'rows', type: 'Array', desc: 'Array of row objects or strings' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.sendList(chatId, 'Select item', 'Menu', [
  'Option 1',
  'Option 2',
  'Option 3'
]);`
  },
  'bot.downloadMedia': {
    description: 'Download media from a message',
    params: [
      { name: 'msg', type: 'Object', desc: 'Message object containing media' }
    ],
    example: `const buffer = await bot.downloadMedia(msg);
if (buffer) {
  fs.writeFileSync('downloaded.jpg', buffer);
}`
  },
  'bot.groupMetadata': {
    description: 'Get detailed group information',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Group chat ID' },
      { name: 'getAllMembers', type: 'Boolean', desc: 'Get all members (default: false)' }
    ],
    example: `const metadata = await bot.groupMetadata(chatId);
console.log(metadata.subject);
console.log(metadata.admins);`
  },
  'bot.isAdmin': {
    description: 'Check if user is admin in group',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Group chat ID' },
      { name: 'userId', type: 'Number', desc: 'User ID to check' }
    ],
    example: `const isAdmin = await bot.isAdmin(chatId, userId);
if (isAdmin) {
  console.log('User is admin');
}`
  },
  'bot.getChatAdministrators': {
    description: 'Get list of chat administrators',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' }
    ],
    example: `const admins = await bot.getChatAdministrators(chatId);`
  },
  'bot.deleteMessage': {
    description: 'Delete a message',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'messageId', type: 'Number', desc: 'Message ID to delete' }
    ],
    example: `await bot.deleteMessage(chatId, messageId);`
  },
  'bot.editMessage': {
    description: 'Edit message text',
    params: [
      { name: 'chatId', type: 'String|Number|Object', desc: 'Chat ID or message object' },
      { name: 'messageId', type: 'Number', desc: 'Message ID' },
      { name: 'text', type: 'String', desc: 'New text' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await bot.editMessage(chatId, messageId, 'Updated text');`
  },
  'bot.sendChatAction': {
    description: 'Send chat action (typing, uploading, etc)',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'action', type: 'String', desc: 'Action type' }
    ],
    example: `await bot.sendChatAction(chatId, 'typing');`
  },
  'bot.getName': {
    description: 'Get name of user or chat',
    params: [
      { name: 'jid', type: 'Number|Object', desc: 'User ID or chat object (optional)' },
      { name: 'withoutContact', type: 'Boolean', desc: 'Return username instead of first_name' }
    ],
    example: `const name = await bot.getName(userId);`
  },
  'bot.banChatMember': {
    description: 'Ban a user from chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'userId', type: 'Number', desc: 'User ID to ban' },
      { name: 'options', type: 'Object', desc: 'Options (optional)' }
    ],
    example: `await bot.banChatMember(chatId, userId);`
  },
  'bot.unbanChatMember': {
    description: 'Unban a user from chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'userId', type: 'Number', desc: 'User ID to unban' },
      { name: 'options', type: 'Object', desc: 'Options (optional)' }
    ],
    example: `await bot.unbanChatMember(chatId, userId);`
  },
  'bot.restrictChatMember': {
    description: 'Restrict user permissions in chat',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'userId', type: 'Number', desc: 'User ID' },
      { name: 'options', type: 'Object', desc: 'Permission options' }
    ],
    example: `await bot.restrictChatMember(chatId, userId, {
  permissions: { can_send_messages: false }
});`
  },
  'bot.promoteChatMember': {
    description: 'Promote user to admin',
    params: [
      { name: 'chatId', type: 'String|Number', desc: 'Chat ID' },
      { name: 'userId', type: 'Number', desc: 'User ID' },
      { name: 'options', type: 'Object', desc: 'Admin permission options' }
    ],
    example: `await bot.promoteChatMember(chatId, userId, {
  can_delete_messages: true
});`
  },
  'bot.getBuffer': {
    description: 'Download file from URL as buffer',
    params: [
      { name: 'url', type: 'String', desc: 'File URL' }
    ],
    example: `const buffer = await bot.getBuffer('https://example.com/file.jpg');`
  },
  'bot.delay': {
    description: 'Delay execution (promise-based)',
    params: [
      { name: 'ms', type: 'Number', desc: 'Milliseconds to delay' }
    ],
    example: `await bot.delay(1000);`
  },
  'bot.msToTime': {
    description: 'Convert milliseconds to readable time format',
    params: [
      { name: 'ms', type: 'Number', desc: 'Milliseconds' }
    ],
    example: `const time = bot.msToTime(3665000);`
  },
  'bot.formatSize': {
    description: 'Format bytes to readable size',
    params: [
      { name: 'bytes', type: 'Number', desc: 'Bytes size' }
    ],
    example: `const size = bot.formatSize(1024000);`
  },
  'bot.pickRandom': {
    description: 'Pick random item from array',
    params: [
      { name: 'array', type: 'Array', desc: 'Array to pick from' }
    ],
    example: `const random = bot.pickRandom(['apple', 'banana']);`
  },
  'bot.resize': {
    description: 'Resize image buffer using sharp',
    params: [
      { name: 'buffer', type: 'Buffer', desc: 'Image buffer' },
      { name: 'width', type: 'Number', desc: 'Target width' },
      { name: 'height', type: 'Number', desc: 'Target height' }
    ],
    example: `const resized = await bot.resize(imageBuffer, 300, 300);`
  }
};

const smsgFunctions = {
  'm.reply': {
    description: 'Reply to the current message',
    params: [
      { name: 'text', type: 'String|Object', desc: 'Reply text or media object' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await m.reply('Hello!');

await m.reply('*Bold text*', { parse_mode: 'Markdown' });

await m.reply({
  photo: buffer,
  caption: 'Photo caption'
});`
  },
  'm.replyToSender': {
    description: 'Reply directly to the sender',
    params: [
      { name: 'text', type: 'String', desc: 'Reply text' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `await m.replyToSender('Direct reply');`
  },
  'm.replyToQuoted': {
    description: 'Reply to the quoted message',
    params: [
      { name: 'text', type: 'String', desc: 'Reply text' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `if (m.quoted) {
  await m.replyToQuoted('Replying to quoted');
}`
  },
  'm.download': {
    description: 'Download media from current message',
    params: [],
    example: `const buffer = await m.download();
if (buffer) {
  fs.writeFileSync('media.jpg', buffer);
}`
  },
  'm.delete': {
    description: 'Delete the current message',
    params: [],
    example: `await m.delete();`
  },
  'm.react': {
    description: 'React to the current message with emoji',
    params: [
      { name: 'emoji', type: 'String', desc: 'Emoji to react with' }
    ],
    example: `await m.react('👍');`
  },
  'm.copy': {
    description: 'Create a copy of message object',
    params: [],
    example: `const messageCopy = m.copy();`
  },
  'm.quoted.reply': {
    description: 'Reply to the quoted message (if exists)',
    params: [
      { name: 'text', type: 'String', desc: 'Reply text' },
      { name: 'options', type: 'Object', desc: 'Additional options (optional)' }
    ],
    example: `if (m.quoted) {
  await m.quoted.reply('Reply to quoted');
}`
  },
  'm.quoted.download': {
    description: 'Download media from quoted message',
    params: [],
    example: `if (m.quoted) {
  const buffer = await m.quoted.download();
}`
  },
  'm.quoted.delete': {
    description: 'Delete the quoted message',
    params: [],
    example: `if (m.quoted) {
  await m.quoted.delete();
}`
  },
  'm.quoted.react': {
    description: 'React to the quoted message',
    params: [
      { name: 'emoji', type: 'String', desc: 'Emoji to react with' }
    ],
    example: `if (m.quoted) {
  await m.quoted.react('👍');
}`
  },
  'm.quoted.copy': {
    description: 'Create a copy of quoted message object',
    params: [],
    example: `if (m.quoted) {
  const quotedCopy = m.quoted.copy();
}`
  }
};

app.get('/api/functions', (req, res) => {
  res.json({
    bot: botFunctions,
    smsg: smsgFunctions
  });
});

app.get('/api/bot-functions', (req, res) => {
  res.json(botFunctions);
});

app.get('/api/smsg-functions', (req, res) => {
  res.json(smsgFunctions);
});

app.get('/api/bot-functions/:funcName', (req, res) => {
  const funcName = 'bot.' + req.params.funcName;
  const func = botFunctions[funcName];

  if (!func) {
    return res.status(404).json({ error: 'Function not found' });
  }

  res.json({ name: funcName, ...func });
});

app.get('/api/smsg-functions/:funcName', (req, res) => {
  let funcName = req.params.funcName;
  if (funcName.startsWith('quoted.')) {
    funcName = 'm.quoted.' + funcName.replace('quoted.', '');
  } else {
    funcName = 'm.' + funcName;
  }

  const func = smsgFunctions[funcName];

  if (!func) {
    return res.status(404).json({ error: 'Function not found' });
  }

  res.json({ name: funcName, ...func });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`DHX ZY BOT Docs running on http://localhost:${PORT}`);
});
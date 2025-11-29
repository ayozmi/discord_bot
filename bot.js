const { Client, GatewayIntentBits, ChannelType } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

client.on("voiceStateUpdate", async (oldState, newState) => {
  const mainChannelId = process.env.MAIN_CHANNEL_ID; // Hub channel

  if (!newState.member || newState.member.user.bot) return;

  // A. Auto-temp voice channel ↴
  if (newState.channelId === mainChannelId) {
    console.log(
      `${newState.member.displayName} has joined the secret council voice channel.`
    );

    const tempChannel = await newState.guild.channels.create({
      name: `${newState.member.displayName}'s Command Room`,
      type: ChannelType.GuildVoice,
      parent: newState.channel.parentId,
    });

    await newState.member.voice.setChannel(tempChannel);

    const interval = setInterval(() => {
      if (tempChannel.members.size === 0) {
        tempChannel.delete().catch(() => {});
        clearInterval(interval);
      }
    }, 30);
  }
});

client.login(
  process.env.DISCORD_BOT_TOKEN
);

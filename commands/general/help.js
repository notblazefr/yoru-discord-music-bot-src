const { MessageFlags } = require('discord.js');

module.exports = {
    name: 'help',
    aliases: ['h', 'cmds'],
    category: 'general',
    description: 'Displays all available commands and their descriptions.',
    async execute(client, message, args) {
        const prefix = client.db.getPrefix(message.guild.id);
        const searchTarget = args[0]?.toLowerCase();

        const linkButtons = [];
        if (client.config?.invite) linkButtons.push({ type: 2, style: 5, url: client.config.invite, label: 'INVITE YORU' });
        if (client.config?.support) linkButtons.push({ type: 2, style: 5, url: client.config.support, label: 'SUPPORT SERVER' });
        const linkRow = linkButtons.length ? [{ type: 1, components: linkButtons }] : [];

        if (searchTarget === 'vc' || searchTarget === 'voice') {
            const vcCommand = client.commands.get('vc');
            return message.reply({
                flags: [MessageFlags.IsComponentsV2],
                components: [{
                    type: 17,
                    components: [
                        { type: 10, content: '## YORU COMMAND HELP' },
                        { type: 14 },
                        { type: 10, content: '### VOICE COMMANDS' },
                        { type: 10, content: vcCommand?.description || 'Voice channel moderation commands.' },
                        { type: 10, content: '`vc kick [user]`, `vc mute [user]`, `vc unmute [user]`, `vc deafen [user]`, `vc undeafen [user]`, `vc move [user] [channel]`, `vc pull [user]`, `vc lock`, `vc unlock`, `vc private`, `vc public`, `vc muteall`, `vc unmuteall`, `vc deafenall`, `vc undeafenall`, `vc moveall [channel]`, `vc pullall`, `vc limit [number]`' },
                        { type: 14 },
                        { type: 10, content: `-# Requested by **${message.author.username}**` },
                        ...linkRow
                    ]
                }]
            });
        }

        if (searchTarget) {
            const cmd = client.commands.get(searchTarget) || client.commands.find(c => c.aliases?.includes(searchTarget));
            if (!cmd) return message.reply({ content: `❌ Could not find a command or alias matching \`${args[0]}\`.` });

            const aliases = cmd.aliases?.length ? cmd.aliases.map(a => `\`${a}\``).join(', ') : 'None';
            return message.reply({
                flags: [MessageFlags.IsComponentsV2],
                components: [{
                    type: 17,
                    components: [
                        { type: 10, content: `## ${cmd.name.toUpperCase()}` },
                        { type: 14 },
                        { type: 10, content: `**Category:** ${cmd.category || 'other'}\n**Aliases:** ${aliases}\n**Description:** ${cmd.description || 'No description provided.'}` },
                        { type: 14 },
                        { type: 10, content: `-# Usage: \`${prefix}${cmd.name}\` · Requested by **${message.author.username}**` },
                        ...linkRow
                    ]
                }]
            });
        }

        const categories = new Map();
        for (const command of client.commands.values()) {
            const category = (command.category || 'other').toLowerCase();
            if (!categories.has(category)) categories.set(category, []);
            categories.get(category).push(command);
        }
        const categoryOrder = ['general', 'music', 'vc'];
        const orderedCategories = [
            ...categoryOrder.filter(category => categories.has(category)),
            ...[...categories.keys()].filter(category => !categoryOrder.includes(category)).sort()
        ];
        const sections = orderedCategories.map(category => {
            const commands = categories.get(category)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map(command => `\`${command.name}\`${command.aliases?.length ? ` (${command.aliases.map(a => `\`${a}\``).join(', ')})` : ''}`)
                .join(', ');
            return `### ${category.toUpperCase()}\n${commands}`;
        });

        return message.reply({
            flags: [MessageFlags.IsComponentsV2],
            components: [{
                type: 17,
                components: [
                    { type: 10, content: '## YORU HELP MENU' },
                    { type: 14 },
                    { type: 10, content: `**Total commands:** ${client.commands.size}\n**Prefix:** \`${prefix}\`\nUse \`${prefix}help <command>\` for details or \`${prefix}help vc\` for voice commands.` },
                    { type: 14 },
                    ...sections.map(content => ({ type: 10, content })),
                    ...linkRow
                ]
            }]
        });
    }
};

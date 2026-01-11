const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder
} = require("discord.js");
const fs = require("fs");
const path = require("path");

function loadButtons(client) {
    const buttonsFolder = path.join(__dirname, "..", "buttons");
    const buttonFiles = fs.readdirSync(buttonsFolder).filter(file => file.endsWith(".js"));

    const allButtonModules = buttonFiles.map(file => require(path.join(buttonsFolder, file)));

    allButtonModules.sort((a, b) => (a.order || 0) - (b.order || 0));

    const allButtons = [];

    if (!client.buttons) client.buttons = new Map();

    for (const buttonModule of allButtonModules) {
        if (buttonModule.button && buttonModule.runInteraction) {
            allButtons.push(buttonModule.button);
            client.buttons.set(buttonModule.button.data?.custom_id || buttonModule.button.customId, buttonModule);
        } else {
            console.warn(`[AVERTISSEMENT] Un fichier bouton n'est pas valide.`);
        }
    }

    const rows = [];
    for (let i = 0; i < allButtons.length; i += 5) {
        rows.push(new ActionRowBuilder().addComponents(allButtons.slice(i, i + 5)));
    }

    return rows;
}

const rondeEmbed = new EmbedBuilder()
    .setTitle("Comment effectuer une ronde !")
    .setDescription(
        "- **Prenez un hang-glider et téléportez-vous en dessus de la BC, puis vérifiez qu'il n'y ait aucun tunnel dans l'eau.**\n\n" +
        "- Examinez les murs de sable, si un mur est détruit : Faites un tour complet autour de la base, en vous concentrant sur la zone jouxtante, et vérifiez qu'aucun autre dégât ne soit présent.\n\n" +
        "### Si un wither est actuellement vers la BC, des anti-tunnels ou la crêpe endommagée, appuyez immédiatement sur : 'N' pour nord - 'S' pour sud - 'E' pour Est - 'O' pour Ouest - 'T' pour tunnel, sinon, appuyez sur 'RAS' pour Rien à signaler."
    )
    .setColor("#b52102");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ronde")
        .setDescription("Démarre une ronde BC"),
    name: "ronde",
    permissions: ["SEND_MESSAGES"],
    category: "commands",
    usage: "ronde",
    exemple: ["ronde"],
    description: "Commande RondeBC",

    async run(client, interaction) {
        const rows = loadButtons(client);
        await interaction.reply({
            embeds: [rondeEmbed],
            components: rows
        });
    }
};

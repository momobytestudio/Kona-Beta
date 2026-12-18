const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class GuildLanguage extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
            guildId: { type: DataTypes.STRING(24), allowNull: false, unique: true },
            language: { type: DataTypes.STRING(8), allowNull: false, defaultValue: 'en' }
        }, {
            sequelize,
            modelName: 'GuildLanguage',
            tableName: 'guild_languages',
            timestamps: true,
            indexes: [{ unique: true, fields: ['guildId'] }]
        });
        return this;
    }
}
module.exports = GuildLanguage;

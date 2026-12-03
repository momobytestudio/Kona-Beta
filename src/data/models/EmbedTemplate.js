const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');
class EmbedTemplate extends BaseModel {
    static CACHE_KEYS = [['guildId']];
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
            guildId: { type: DataTypes.STRING, allowNull: false },
            name: { type: DataTypes.STRING, allowNull: false },
            target: { type: DataTypes.STRING, allowNull: false },
            templateData: { type: DataTypes.TEXT, allowNull: false }
        }, { sequelize, modelName: 'EmbedTemplate', tableName: 'embed_templates', timestamps: true, indexes: [{ fields: ['guildId'] }] });
        return this;
    }
}
module.exports = EmbedTemplate;

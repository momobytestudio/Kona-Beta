const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class PremiumHistory extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
            userId: { type: DataTypes.STRING, allowNull: false },
            guildId: { type: DataTypes.STRING, allowNull: true },
            sourceId: { type: DataTypes.STRING, allowNull: true },
            action: { type: DataTypes.STRING, allowNull: false },
            details: { type: DataTypes.JSON, allowNull: false, defaultValue: {} }
        }, {
            sequelize,
            modelName: 'PremiumHistory',
            tableName: 'premium_history',
            timestamps: true,
            indexes: [{ fields: ['userId', 'createdAt'] }, { fields: ['guildId', 'createdAt'] }]
        });
        return this;
    }
}

module.exports = PremiumHistory;

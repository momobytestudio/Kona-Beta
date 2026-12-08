const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class PremiumSource extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
            sourceId: { type: DataTypes.STRING, allowNull: false, unique: true },
            userId: { type: DataTypes.STRING, allowNull: false },
            sourceType: { type: DataTypes.ENUM('boost', 'subscription', 'manual'), allowNull: false },
            tier: { type: DataTypes.ENUM('supporter', 'super_supporter', 'elite_supporter', 'premium', 'premium_plus'), allowNull: false },
            status: { type: DataTypes.ENUM('active', 'grace', 'revoked', 'expired'), allowNull: false, defaultValue: 'active' },
            startsAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
            expiresAt: { type: DataTypes.DATE, allowNull: true },
            graceUntil: { type: DataTypes.DATE, allowNull: true },
            metadata: { type: DataTypes.JSON, allowNull: false, defaultValue: {} }
        }, {
            sequelize,
            modelName: 'PremiumSource',
            tableName: 'premium_sources',
            timestamps: true,
            indexes: [
                { fields: ['userId', 'status'] },
                { fields: ['sourceType', 'status'] },
                { fields: ['expiresAt'] }
            ]
        });
        return this;
    }
}

module.exports = PremiumSource;

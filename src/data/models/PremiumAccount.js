const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class PremiumAccount extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            selectedGuildId: { type: DataTypes.STRING, allowNull: true },
            selectedAt: { type: DataTypes.DATE, allowNull: true }
        }, {
            sequelize,
            modelName: 'PremiumAccount',
            tableName: 'premium_accounts',
            timestamps: true,
            indexes: [{ fields: ['selectedGuildId'] }]
        });
        return this;
    }
}

module.exports = PremiumAccount;

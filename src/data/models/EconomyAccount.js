const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyAccount extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
            wallet: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '0' },
            bank: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '0' },
            dailyStreak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
            lastDailyAt: { type: DataTypes.DATE, allowNull: true }
        }, {
            sequelize,
            modelName: 'EconomyAccount',
            tableName: 'economy_accounts',
            timestamps: true,
            indexes: [{ fields: ['updatedAt'] }]
        });
        return this;
    }
}

module.exports = EconomyAccount;

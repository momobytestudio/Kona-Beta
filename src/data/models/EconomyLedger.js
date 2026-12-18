const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyLedger extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
            userId: { type: DataTypes.STRING(20), allowNull: false },
            amount: { type: DataTypes.BIGINT, allowNull: false },
            balanceType: { type: DataTypes.ENUM('wallet', 'bank'), allowNull: false },
            balanceAfter: { type: DataTypes.BIGINT, allowNull: false },
            type: { type: DataTypes.STRING(32), allowNull: false },
            reason: { type: DataTypes.STRING(255), allowNull: false },
            referenceId: { type: DataTypes.STRING(64), allowNull: true },
            actorId: { type: DataTypes.STRING(20), allowNull: true }
        }, {
            sequelize,
            modelName: 'EconomyLedger',
            tableName: 'economy_ledger',
            timestamps: true,
            updatedAt: false,
            indexes: [
                { fields: ['userId', 'createdAt'] },
                { fields: ['referenceId'] }
            ]
        });
        return this;
    }
}

module.exports = EconomyLedger;

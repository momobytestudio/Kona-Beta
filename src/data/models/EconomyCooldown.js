const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyCooldown extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
            action: { type: DataTypes.STRING(32), primaryKey: true, allowNull: false },
            nextAvailableAt: { type: DataTypes.DATE, allowNull: false }
        }, {
            sequelize,
            modelName: 'EconomyCooldown',
            tableName: 'economy_cooldowns',
            timestamps: true,
            indexes: [{ fields: ['nextAvailableAt'] }]
        });
        return this;
    }
}

module.exports = EconomyCooldown;

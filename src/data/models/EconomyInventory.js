const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyInventory extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
            itemId: { type: DataTypes.STRING(32), primaryKey: true, allowNull: false },
            quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
        }, {
            sequelize,
            modelName: 'EconomyInventory',
            tableName: 'economy_inventory',
            timestamps: true,
            indexes: [{ fields: ['itemId'] }]
        });
        return this;
    }
}
module.exports = EconomyInventory;

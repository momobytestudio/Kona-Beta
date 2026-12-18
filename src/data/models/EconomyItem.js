const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyItem extends BaseModel {
    static init(sequelize) {
        super.init({
            itemId: { type: DataTypes.STRING(32), primaryKey: true, allowNull: false },
            name: { type: DataTypes.STRING(64), allowNull: false },
            description: { type: DataTypes.STRING(255), allowNull: false },
            category: { type: DataTypes.STRING(24), allowNull: false },
            price: { type: DataTypes.BIGINT, allowNull: false },
            sellPrice: { type: DataTypes.BIGINT, allowNull: false },
            maxStack: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 99 },
            active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
        }, { sequelize, modelName: 'EconomyItem', tableName: 'economy_items', timestamps: true });
        return this;
    }
}
module.exports = EconomyItem;

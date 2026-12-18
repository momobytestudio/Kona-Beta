const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class StockHolding extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
            symbol: { type: DataTypes.STRING(8), primaryKey: true, allowNull: false },
            shares: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '0' },
            averageCost: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '0' }
        }, {
            sequelize,
            modelName: 'StockHolding',
            tableName: 'stock_holdings',
            timestamps: true,
            indexes: [{ fields: ['symbol'] }]
        });
        return this;
    }
}
module.exports = StockHolding;

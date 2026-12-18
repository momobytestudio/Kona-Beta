const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class StockPriceHistory extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
            symbol: { type: DataTypes.STRING(8), allowNull: false },
            price: { type: DataTypes.BIGINT, allowNull: false },
            previousPrice: { type: DataTypes.BIGINT, allowNull: false },
            changePercent: { type: DataTypes.DECIMAL(8, 4), allowNull: false },
            marketHour: { type: DataTypes.DATE, allowNull: false }
        }, {
            sequelize,
            modelName: 'StockPriceHistory',
            tableName: 'stock_price_history',
            timestamps: true,
            updatedAt: false,
            indexes: [
                { unique: true, fields: ['symbol', 'marketHour'] },
                { fields: ['marketHour'] }
            ]
        });
        return this;
    }
}
module.exports = StockPriceHistory;

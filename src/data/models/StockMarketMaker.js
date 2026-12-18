const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class StockMarketMaker extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.STRING(24), primaryKey: true, defaultValue: 'KMA' },
            cashBalance: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '50000000' },
            inventory: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
            lastRebalancedAt: { type: DataTypes.DATE, allowNull: true }
        }, {
            sequelize,
            modelName: 'StockMarketMaker',
            tableName: 'stock_market_maker',
            timestamps: true
        });
        return this;
    }
}
module.exports = StockMarketMaker;

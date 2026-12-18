const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class StockCompany extends BaseModel {
    static init(sequelize) {
        super.init({
            symbol: { type: DataTypes.STRING(8), primaryKey: true, allowNull: false },
            name: { type: DataTypes.STRING(80), allowNull: false },
            sector: { type: DataTypes.STRING(40), allowNull: false },
            currentPrice: { type: DataTypes.BIGINT, allowNull: false },
            previousPrice: { type: DataTypes.BIGINT, allowNull: false },
            minPrice: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '1' },
            maxPrice: { type: DataTypes.BIGINT, allowNull: false, defaultValue: '1000000' },
            lastUpdatedAt: { type: DataTypes.DATE, allowNull: true }
        }, {
            sequelize,
            modelName: 'StockCompany',
            tableName: 'stock_companies',
            timestamps: true
        });
        return this;
    }
}
module.exports = StockCompany;

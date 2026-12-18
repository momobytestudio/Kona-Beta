const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class EconomyAchievement extends BaseModel {
    static init(sequelize) {
        super.init({
            userId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
            achievementId: { type: DataTypes.STRING(40), primaryKey: true, allowNull: false },
            unlockedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
        }, { sequelize, modelName: 'EconomyAchievement', tableName: 'economy_achievements', timestamps: false });
        return this;
    }
}
module.exports = EconomyAchievement;

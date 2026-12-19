const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');

class TeamMember extends BaseModel {
    static init(sequelize) {
        super.init({
            id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
            userId: { type: DataTypes.STRING(24), allowNull: false, unique: true },
            username: { type: DataTypes.STRING(100), allowNull: false },
            role: {
                type: DataTypes.STRING(24),
                allowNull: false,
                validate: { isIn: [['developer', 'co-developer', 'tester']] }
            },
            assignedBy: { type: DataTypes.STRING(24), allowNull: false },
            assignedByUsername: { type: DataTypes.STRING(100), allowNull: false }
        }, {
            sequelize,
            modelName: 'TeamMember',
            tableName: 'team_members',
            timestamps: true,
            indexes: [{ fields: ['role'] }]
        });
        return this;
    }
}

module.exports = TeamMember;

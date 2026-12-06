const { DataTypes } = require('sequelize');
const sequelize = require('../sequelize');

const KonaUpdate = sequelize.define('KonaUpdate', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    imageUrl: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    createdBy: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'kona_updates',
    timestamps: true,
    indexes: [
        { fields: ['createdAt'] }
    ]
});

module.exports = KonaUpdate;

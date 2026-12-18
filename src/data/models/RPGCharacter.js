const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');
class RPGCharacter extends BaseModel {
 static init(sequelize) {
  super.init({ userId:{type:DataTypes.STRING(20),primaryKey:true}, level:{type:DataTypes.INTEGER,defaultValue:1}, xp:{type:DataTypes.BIGINT,defaultValue:'0'}, hp:{type:DataTypes.INTEGER,defaultValue:100}, maxHp:{type:DataTypes.INTEGER,defaultValue:100}, attack:{type:DataTypes.INTEGER,defaultValue:10}, defense:{type:DataTypes.INTEGER,defaultValue:5}, pity:{type:DataTypes.INTEGER,defaultValue:0}, guaranteedFeatured:{type:DataTypes.BOOLEAN,defaultValue:false}, lastAdventureAt:{type:DataTypes.DATE} },{sequelize,modelName:'RPGCharacter',tableName:'rpg_characters'});
  return this;
 }
}
module.exports=RPGCharacter;
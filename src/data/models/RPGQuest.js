const { DataTypes } = require('sequelize');
const BaseModel = require('../BaseModel');
class RPGQuest extends BaseModel {
 static init(sequelize) {
  super.init({ userId:{type:DataTypes.STRING(20),primaryKey:true}, questId:{type:DataTypes.STRING(48),primaryKey:true}, progress:{type:DataTypes.INTEGER,defaultValue:0}, claimed:{type:DataTypes.BOOLEAN,defaultValue:false} },{sequelize,modelName:'RPGQuest',tableName:'rpg_quests'});
  return this;
 }
}
module.exports=RPGQuest;
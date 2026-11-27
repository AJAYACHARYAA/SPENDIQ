import mongoose from 'mongoose';

const timestamps = { timestamps: true };
const userSchema = new mongoose.Schema({ username:{type:String,required:true,unique:true,trim:true,lowercase:true,minlength:3,maxlength:20,match:/^[A-Za-z0-9_]+$/}, pinHash:{type:String,required:true} }, timestamps);
export const User = mongoose.model('User',userSchema);

const categorySchema = new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},name:{type:String,required:true},type:{type:String,enum:['income','expense'],required:true},icon:String,color:String,isDefault:{type:Boolean,default:false}},timestamps);
categorySchema.index({userId:1,name:1,type:1},{unique:false});
export const Category=mongoose.model('Category',categorySchema);

const transactionSchema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},type:{type:String,enum:['income','expense'],required:true},amount:{type:Number,required:true,min:0.01},categoryId:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},description:{type:String,trim:true,maxlength:200},paymentMethod:{type:String,enum:['Cash','UPI','Debit Card','Credit Card','Bank Transfer','Other'],required:true},transactionDate:{type:Date,required:true,default:Date.now},receiptUrl:String,receiptPublicId:String},timestamps);
transactionSchema.index({userId:1,transactionDate:-1});
export const Transaction=mongoose.model('Transaction',transactionSchema);

const budgetSchema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},categoryId:{type:mongoose.Schema.Types.ObjectId,ref:'Category',default:null},amount:{type:Number,required:true,min:0},month:{type:Number,min:1,max:12,required:true},year:{type:Number,required:true}},timestamps);
budgetSchema.index({userId:1,month:1,year:1,categoryId:1},{unique:true});
export const Budget=mongoose.model('Budget',budgetSchema);

const goalSchema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},name:{type:String,required:true},targetAmount:{type:Number,required:true,min:0.01},savedAmount:{type:Number,default:0,min:0},deadline:Date,description:String,status:{type:String,enum:['active','completed'],default:'active'}},timestamps);
goalSchema.index({userId:1,status:1});
export const Goal=mongoose.model('SavingsGoal',goalSchema);

const recurringSchema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},name:{type:String,required:true},amount:{type:Number,required:true,min:0.01},categoryId:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},frequency:{type:String,enum:['weekly','monthly','yearly'],required:true},startDate:{type:Date,required:true},nextDueDate:{type:Date,required:true},description:String,isActive:{type:Boolean,default:true}},timestamps);
export const Recurring=mongoose.model('RecurringExpense',recurringSchema);

const challengeSchema=new mongoose.Schema({title:{type:String,required:true},description:String,type:{type:String,enum:['no-spend','saving','tracking'],required:true},duration:{type:Number,required:true},targetAmount:Number,isDefault:{type:Boolean,default:true}},timestamps);
export const Challenge=mongoose.model('Challenge',challengeSchema);

const userChallengeSchema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},challengeId:{type:mongoose.Schema.Types.ObjectId,ref:'Challenge',required:true},startDate:{type:Date,required:true,default:Date.now},endDate:Date,progress:{type:Number,default:0},streak:{type:Number,default:0},status:{type:String,enum:['active','completed','abandoned'],default:'active'},dailyEntries:[{date:Date,completed:Boolean}]},timestamps);
export const UserChallenge=mongoose.model('UserChallenge',userChallengeSchema);

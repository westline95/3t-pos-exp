import { Op, where } from "sequelize";
import sequelize from "../config/Database.js";
import AllModel from "../models/AllModel.js";
import bcrypt from "bcrypt";


const getAllEmployeeWP = async(req, res) => {
    try{
       const employeeWP = await AllModel.EmployeeWorkPeriodModel.findAll({
            include: [
                {
                    model: AllModel.EmployeesModel,
                    required: true
                }, 
            ]
       });
       res.status(201).json(employeeWP);
    }
    catch(error) {
        res.status(500).json({err: error.message});
    }
};

// controlling for lazy load and pagination
const getAllEmployeeWPLazy = async (req, res) => {
    const clientTimezone = req.headers['x-client-timezone'] || 'Asia/Jakarta';
    const { first, rows, sortField, sortOrder, globalFilter } = req.query;

    const offset = parseInt(first);
    const rowsPerPage = offset + parseInt(rows);

    try {
        if(!globalFilter || globalFilter == '' || globalFilter == null || globalFilter == undefined){
            const allEmpWP = await AllModel.EmployeeWorkPeriodModel.findAndCountAll({
                offset: offset,
                limit: rowsPerPage,
                order:  [['createdAt', 'DESC']],
                include: [
                    {
                        model: AllModel.EmployeesModel,
                        required: true
                    },
                ],
                distinct: true,
            });
            if(allEmpWP){
                // get count and rows
                const count = allEmpWP.count;
                const rows = allEmpWP.rows;
                res.json({
                    totalData: count,
                    totalPage: Math.ceil(count / rowsPerPage),
                    rows: rows  
                });
            } else {
                res.status(404).json({error: `get all emplowee working periods is not found!`});
            }

        } else {
            const whereClause = {
                [Op.or]: [
                        Sequelize.literal(`"employee"."name" ILIKE '%${globalFilter}%'`),
                        Sequelize.literal(`TO_CHAR("employee_work_periods"."start_date" AT TIME ZONE '${clientTimezone}', 'DD/MM/YYYY') LIKE '%${globalFilter}%'`),
                        Sequelize.literal(`"employee_work_periods"."leave_type" ILIKE '%${globalFilter}%'`),
                        Sequelize.literal(`"employee_work_periods"."detail" ILIKE '%${globalFilter}%'`),
                    ]
            }
            const allEmpWP = await AllModel.EmployeeWorkPeriodModel.findAll({
                offset: offset,
                limit: rowsPerPage,
                subQuery:false,
                distinct: true,
                order:  [['createdAt', 'DESC']],
                where: whereClause,
                include: [
                    {
                        model: AllModel.EmployeesModel,
                    },
                ],
            });

            const countRows = await AllModel.EmployeeWorkPeriodModel.count({
                distinct: true,
                where: whereClause,
                include: [
                    {
                        model: AllModel.EmployeesModel,
                    },
                ],
            })
            if(allEmpWP){
                // get count and rows
                const count = countRows;
                const rows = allEmpWP;
                res.json({
                    totalData: count,
                    totalPage: Math.ceil(count / rowsPerPage),
                    rows: rows  
                });
            } else {
                res.status(404).json({error: `get all employee working periods is not found!`});
            }
        }
    } 
    catch(error) {
        res.status(500).json({err: error.message});
    }
}

const getEmployeeWPbyID = async(req, res) => {
    const { employee_id } = req.params;
    try{
        const employeeWP = await AllModel.EmployeeWorkPeriodModel.findAll({
            where: {
                employee_id: employee_id
            },
            include: [
                {
                    model: AllModel.EmployeesModel,
                    required: true
                }, 
            ]
        });
       res.status(201).json(employeeWP);
    }
    catch(error) {
        res.status(500).json({err: error.message});
    }
};

const insertEmployeeWP = async(req, res) => {
    const t = await sequelize.transaction();
    const empWP = req.body;
    
    try {
        //checking first
        const checkingWP = await AllModel.EmployeeWorkPeriodModel.findAll({
            where: {
                employee_id: empWP.employee_id,
                start_date: {[Op.gte]: empWP.start_date},
                end_date: {
                    [Op.and]: {
                        [Op.ne]: null,
                        [Op.lte]: empWP.start_date
                    }
                }
            }
        });

        if(checkingWP) return res.status(403).json({msg: "Can't add more working period with the same tima start date!"});

        const employeeWP = await AllModel.EmployeeWorkPeriodModel.create(empWP, {
            returning: true,
            transaction: t
        });

        await t.commit();
        res.status(201).json({employeeWP: employeeWP});
    }
    catch(error) {
        await t.rollback();
        res.status(500).json({err: error.message});
    }
};

const insertEmployeeAcc = async(req, res) => {
    const t = await sequelize.transaction();    
    const { user, employee_id } = req.body;

    try{
        const checkEmployee = await AllModel.EmployeesModel.findByPk(employee_id);
        
        if(!checkEmployee) return res.status(404).json({msg: "Employee id is not found"});
        
        const checkEmployeeUserMail = await AllModel.UsersModel.findOne({
            where: {
                user_mail: user.user_mail
            }
        });
        
        if(checkEmployeeUserMail) return res.status(400).json({msg: "email aready exist!"});

        const hashedPass = await bcrypt.hash(user.user_pass, 10);
        const newUser = await AllModel.UsersModel.create({
            user_name: user.user_name,
            user_mail: user.user_mail,
            user_pass: hashedPass,
            role: user.role,
            employee_id: employee_id
        }, {
            returning: true,
            transaction: t
        });

        // update user_id => employee
        checkEmployee.user_id = newUser.id;
        await checkEmployee.save({transaction:t});
        
        await t.commit();
        res.status(201).json({message: 'user created'});
    } 
    catch(error) {
        await t.rollback();
        res.status(500).json({err: error.message});
    }
};

const getAllEmployeesByActive = async(req, res) => {
    const is_active = req.query.active;
    try{
       const employees = await AllModel.EmployeesModel.findAll({
            where: {
                is_active: is_active
            },
            include: [
                {
                    model: AllModel.SalarySettingModel,
                    required: false
                }, 
                {
                    model: AllModel.SalaryAdjustmentsModel,
                    order: [["createdAt", "DESC"]],
                    limit: 3,
                    separate: true
                }, 
                {
                    model: AllModel.DepartmentHistoryModel,
                    where: {
                        now_active: true
                    },
                    required: false,
                    include: [{
                        model: AllModel.DepartmentModel,
                        required: false
                    }]
                },
            ]
       });
       res.status(201).json(employees);
    }
    catch(error) {
        res.status(500).json({err: error.message});
    }
};

const updateEmployee = async(req, res) => {
    const t = await sequelize.transaction();
    const employee_id = req.query.id;
    const { employee, department_history_id, department_history, exist } = req.body;

    try{
        // check employeeid
        const checkEmployee = await AllModel.EmployeesModel.findByPk(employee_id);

        if(!checkEmployee) return res.status(404).json({err: 'Employee ID is not found'});

        // update employee
        const employeeData = await AllModel.EmployeesModel.update(employee, {
            where: {
                employee_id: employee_id
            }, 
            returning: true,
            transaction: t
        });

        // check dh
        const checkDH = await AllModel.DepartmentHistoryModel.findByPk(department_history_id);
        if(!checkDH) return res.status(404).json({err: "Department history is not found"})

        let dh;
        if(exist){
            // just update
            dh = await AllModel.DepartmentHistoryModel.update(department_history, {
                where: {
                    department_history_id: department_history_id
                },
                returning: true,
                transaction: t
            })
        } else {
            // non active the old one and create new data
            checkDH.now_active = false;
            checkDH.save({transaction:t});
            dh = await AllModel.DepartmentHistoryModel.create(department_history,{
                returning: true, 
                transaction:t
            })
        }

        await t.commit();
        res.status(201).json({employee: employeeData, department_history: dh});
    }
    catch(error) {
        await t.rollback();
        res.status(500).json({err: error.message});
    }
};

const updateMinorEmployee = async(req, res) => {
    const t = await sequelize.transaction();
    const employee_id = req.query.id;
    const { employee } = req.body;

    try{
        // check employeeid
        const checkEmployee = await AllModel.EmployeesModel.findByPk(employee_id);

        if(!checkEmployee) return res.status(404).json({err: 'Employee ID is not found'});

        // update employee
        const employeeData = await AllModel.EmployeesModel.update(employee, {
            where: {
                employee_id: employee_id
            }, 
            returning: true,
            include: [
                {
                    model: AllModel.SalarySettingModel,
                    where: {
                        now_active: true
                    }
                }, 
                {
                    model: AllModel.DepartmentHistoryModel,
                    where: {
                        now_active: true
                    },
                    include: [{
                        model: AllModel.DepartmentModel,
                    }]
                },
            ],
            transaction: t
        });

        await t.commit();
        res.status(201).json(employeeData);
    }
    catch(error) {
        await t.rollback();
        res.status(500).json({err: error.message});
    }
};

const deleteEmployee = async(req, res) => {
    const t = await sequelize.transaction();
    const  employee_id  = req.query.id;

    try{
        const checkEmployee = await AllModel.EmployeesModel.findByPk(employee_id);

        if(!checkEmployee) return res.status(404).json({err: "Employee id is not found"});

        const deletedEmployee = await AllModel.EmployeesModel.destroy({
            where: {
                employee_id: employee_id
            },
            transaction: t
        });

        await t.commit();
        res.status(201).json(deletedEmployee);
    }
    catch(error) {
        await t.rollback();
        res.status(500).json({err: error.message});
    }
}

export default {
    getAllEmployeeWP,
    getAllEmployeeWPLazy,
    getEmployeeWPbyID,
    insertEmployeeWP
    // insertEmployeeWP,
    // insertEmployeeAcc,
    // getAllEmployees,
    // getAllEmployeesByActive,
    // getEmployee,
    // updateEmployee,
    // updateMinorEmployee,
    // deleteEmployee
}
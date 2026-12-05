const { enforceTenant } = require("../../middleware/tenant");
const router = require("express").Router();
router.use(enforceTenant);
const {
	createClassLevel,
	updateClassLevel,
	createClassLevelFees,
	updateClassLevelFees,
	createBulkClassLevel,
	createBulkClassLevelFees,
	getClassLevelsWithFees,
	getClassLevelsBySchoolId,
	getClassLevelByStudentId,
	deleteClassLevel,
	createSubClassLevel,
	getSubClassLevelsByClassLevelId,
	deleteSubClassLevel,
	updateSubClassLevel,
	getOverview,
	getClassDetails,
	assignStudentsToSubClass,
	removeStudentsFromClass
} = require("../../controllers/registration/ClassLevel");

// Changing classes is for the school's own admin (not teachers, parents, students or the
// platform's system admin). The school itself always comes from the token.
const schoolAdminOnly = (req, res, next) => {
	const u = req.user;
	if (u && u.role === "ADMIN" && u.school_id) return next();
	return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "Only the school admin can change classes" });
};

// Classes page (read model: each class works as a whole class or is split into sub-classes)
// Teachers can look at classes (a normal or class teacher only at their own); head and academic
// teachers can also move students. Creating, renaming and deleting stays with the admin.
const { needs } = require("../../utils/teacherAccess");
const canLook = needs((a) => a.admin || a.teacher);
const canMove = needs((a) => a.admin || a.head || a.academic);
router.get("/overview", canLook, getOverview);
router.get("/details/:class_level_id", canLook, getClassDetails);
router.put("/assign-stream", canMove, assignStudentsToSubClass);
router.put("/remove-students", canMove, removeStudentsFromClass);

router.post("/create", schoolAdminOnly, createClassLevel);
router.put("/update/:class_level_id", schoolAdminOnly, updateClassLevel);
router.post("/bulk", schoolAdminOnly, createBulkClassLevel);
router.post("/fees/create", schoolAdminOnly, createClassLevelFees);
router.post("/fees/bulk", schoolAdminOnly, createBulkClassLevelFees);
router.post("/sub-class-level/create", schoolAdminOnly, createSubClassLevel);

router.put("/sub-class-level/update/:sub_class_level_id", schoolAdminOnly, updateSubClassLevel);
router.put("/fees/update/:class_level_id", schoolAdminOnly, updateClassLevelFees);

router.get("/with-fees/:school_id", getClassLevelsWithFees);
router.get("/sub-class-level/:class_level_id", schoolAdminOnly, getSubClassLevelsByClassLevelId);
router.get("/:school_id", getClassLevelsBySchoolId);
router.get("/:student_id", getClassLevelByStudentId);

router.delete("/delete/:class_level_id", schoolAdminOnly, deleteClassLevel);
router.delete("/sub-class-level/delete/:sub_class_level_id", schoolAdminOnly, deleteSubClassLevel);

module.exports = router;

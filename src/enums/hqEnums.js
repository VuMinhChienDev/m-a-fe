export const departmentMap = [
    {
        id: 2,
        name: 'Đội ngũ kinh doanh',
        children: [
            { id: 4, name: 'Đội kinh doanh 1' },
            { id: 5, name: 'Đội kinh doanh 2' },
            { id: 6, name: 'Đội kinh doanh 3' }
        ]
    },
    {
        id: 3,
        name: 'Đội ngũ hậu cần',
        children: [
            { id: 7, name: 'Đội hậu cần 1' },
            { id: 8, name: 'Đội hậu cần 2' },
            { id: 9, name: 'Đội hậu cần 3' }
        ]
    },
    {
        id: 1,
        name: 'Đội ngũ mua hàng',
        children: [] // Không có bộ phận chi tiết
    },
    {
        id: 10,
        name: 'Đội ngũ nhân sự',
        children: [] // Không có bộ phận chi tiết
    }
]

export const topLevelDepartmentIds = [1, 2, 3, 10];

export const positionMap = {
    1: 'Nhân viên',
    2: 'Đại diện',
    3: 'Trưởng phòng',
    4: 'Phó trưởng phòng',
    5: 'Trưởng bộ phận',
    6: 'Giám đốc',
    7: 'Phó tổng giám đốc',
    8: 'Tổng giám đốc'
}

export const dutyMap = {
    1: 'Thành viên đội',
    2: 'Trưởng đội',
    3: 'Trưởng bộ phận'
}

export const getDepartmentNameById = (id) => {
    for (const dept of departmentMap) {
        if (dept.id === id) return dept.name;
        const child = dept.children?.find(child => child.id === id);
        if (child) return child.name;
    }
    return '';
}

export const getTopDepartmentNameById = (id) => {
    const dept = departmentMap.find(d => d.id === id);
    return dept ? dept.name : '';
};

export const PRODUCT_TYPE_MAP = {
    1: 'Nguyên liệu thô',
    2: 'Sản phẩm',
    3: 'Hàng lưu trữ',
    4: 'Vật tư tiêu hao',
    5: 'Vật tư cơ sở',
    6: 'Quà tặng',
    7: 'Khác',
};

export const PRODUCT_GROUP_MAP = {
    1: 'Nhiệt độ thường',
    2: 'Lạnh',
    3: 'Đông lạnh',
    4: 'Khác',
};

export const PRODUCT_ATTRIBUTE_MAP = {
    1: 'Thực phẩm tươi',
    2: 'Thực phẩm không tươi',
    3: 'Phi thực phẩm',
};
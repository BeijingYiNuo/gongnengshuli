import { generateId } from '../utils/id-generator.js';

const LAST_NAMES = '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜';
const FIRST_NAMES_M = ['伟','强','磊','军','勇','杰','涛','明','超','鹏','飞','刚','斌','宇','浩','亮','峰','毅','俊','宁','旭','洋','博','文','辉','晟','宸','瑞','凯'];
const FIRST_NAMES_F = ['芳','敏','静','丽','婷','雪','玲','娟','艳','霞','秀','兰','凤','洁','梅','萍','红','蓉','颖','慧','莉','燕','倩','娜','琳','晶','媛'];

const POSITIONS = [
  '电话销售专员','财税顾问','销售代表','客户经理','电销主管',
  '财务顾问','销售专员','电话客服','业务员','客户专员',
  '理财顾问','保险顾问','信贷经理',
];

const SKILLS = [
  ['电话销售','客户开发','沟通谈判','CRM系统'],
  ['客户维护','外呼系统','异议处理','电话邀约'],
  ['财税知识','电销技巧','客户转化','Excel'],
  ['销售话术','客户管理','团队协作','抗压能力'],
  ['客户跟进','销售漏斗','业绩达成','办公软件'],
  ['电话营销','客户关系','目标管理','沟通表达'],
  ['财税服务','客户拓展','谈判技巧','数据分析'],
];

const DEGREES = ['大专','大专','大专','高中','高中','本科','大专','中专','大专','高中'];
const MAJORS = ['市场营销','会计','财务管理','工商管理','电子商务','', '', '国际经济与贸易','行政管理','计算机应用'];
const SCHOOLS = [
  'XX职业技术学院','XX财经学院','XX工商学院','XX职业学院','XX广播电视大学',
  'XX经贸学院','XX商业学院','XX科技学院','XX城市学院','XX继续教育学院',
];

const COMPANIES = [
  '金财通财税','慧算账','快法务','大账房','云帐房',
  '好会计财税','中税网','亿企赢','税友集团','百望云',
  '神州顺利办','噼里啪财税','众鑫财税','和信财税','易财税',
];

const SOURCES = ['job-board','referral','headhunter','job-board','job-board'];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN(arr, n) { const s = new Set(); while(s.size < Math.min(n, arr.length)) s.add(pick(arr)); return [...s]; }
function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

export class DemoGenerator {
  static generateResume() {
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const isMale = Math.random() > 0.45;
    const firstNames = isMale ? FIRST_NAMES_M : FIRST_NAMES_F;
    const firstName = pick(firstNames) + (Math.random() > 0.5 ? pick(firstNames) : '');
    const name = lastName + firstName;

    const position = pick(POSITIONS);
    const skills = pickN(pick(SKILLS), randInt(3, 5));

    const school = pick(SCHOOLS);
    const degree = pick(DEGREES);
    const major = pick(MAJORS);
    const gradYear = randInt(2006, 2024);
    const age = 2026 - (gradYear - (degree === '本科' ? 22 : degree === '大专' ? 21 : 18));

    // Sales career: many short stints
    const totalYears = Math.max(1, age - (degree === '本科' ? 22 : degree === '大专' ? 21 : 18));
    const experience = [];
    let yearCursor = gradYear + (Math.random() > 0.5 ? randInt(0, 2) : 0);

    // 2-4 companies, 0.5-2.5 years each
    const companyCount = randInt(2, 4);
    for (let i = 0; i < companyCount && yearCursor < 2026; i++) {
      const duration = randInt(6, 30); // months
      const endYear = Math.min(2026, yearCursor + Math.ceil(duration / 12));
      const company = pick(COMPANIES.filter(c => !experience.some(e => e.company === c)));

      experience.push({
        company,
        title: i === 0 && companyCount > 2 ? pick(['销售专员','销售代表','业务员','电话客服']) : position,
        startDate: `${yearCursor}-${String(randInt(1,12)).padStart(2,'0')}`,
        endDate: endYear >= 2026 ? '至今' : `${endYear}-${String(randInt(1,12)).padStart(2,'0')}`,
        description: pick([
          `负责${pick(['财税产品','代理记账','工商注册'])}的${pick(['电话销售','客户开发','业务拓展'])}，月均${pick(['开发新客户50+','成交10-15单','业绩8-12万'])}。`,
          `通过${pick(['电话外呼','线上沟通','渠道拓展'])}进行客户开发与维护，${pick(['季度业绩达标率90%+','年度完成率110%'])}。`,
          `主要负责${pick(['老客户维护','新客户开发','客户续费'])}工作，${pick(['客户满意度高','续费率85%+'])}。`,
        ]),
      });
      yearCursor = endYear >= 2026 ? 2026 : endYear;
    }

    // If too few companies, add one more
    if (experience.length < 2) {
      experience.push({
        company: pick(COMPANIES.filter(c => !experience.some(e => e.company === c))),
        title: pick(['销售专员','业务员','电话客服']),
        startDate: `${randInt(2018, 2023)}-${String(randInt(1,12)).padStart(2,'0')}`,
        endDate: `${randInt(2021, 2024)}-${String(randInt(1,12)).padStart(2,'0')}`,
        description: pick(['负责电话销售工作，完成日常客户开发任务。','参与客户维护与跟进，协助团队完成业绩目标。']),
      });
    }

    return {
      id: generateId(),
      name, email: `demo${randInt(100,999)}@test.com`,
      phone: `1${randInt(30,99)}${String(randInt(10000000, 99999999))}`,
      position,
      fileName: '',
      skills,
      education: major ? [{
        school, degree, major,
        startYear: gradYear - (degree === '本科' ? 4 : degree === '大专' ? 3 : 3),
        endYear: gradYear,
      }] : [{
        school, degree, major: '',
        startYear: gradYear - (degree === '高中' ? 3 : 3),
        endYear: gradYear,
      }],
      experience,
      summary: `${totalYears}年销售经验，${degree}学历。${Math.random() > 0.5 ? '沟通能力强，抗压能力好。' : '有财税行业背景，客户开发经验丰富。'}`,
      status: 'new',
      source: pick(SOURCES),
      notes: pick(['', '', '', '期望底薪5000+', '有电销团队管理经验', '沟通表达清晰', '需确认过往业绩', '跳槽较频繁需关注', '有同行经验']),
      createdAt: new Date(Date.now() - randInt(0, 30) * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static generateBatch(count = 20) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(this.generateResume());
    }
    return list;
  }
}

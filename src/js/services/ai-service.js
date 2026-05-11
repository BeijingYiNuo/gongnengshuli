// Mock AI resume analysis — for demo purposes
export class AIService {
  // Simulate AI resume scoring (0-100)
  static scoreResume(resume) {
    let score = 30; // baseline
    const skillCount = (resume.skills || []).length;
    if (skillCount >= 6) score += 12;
    else if (skillCount >= 4) score += 8;
    else if (skillCount >= 2) score += 4;

    const hasEdu = (resume.education || []).length > 0;
    if (hasEdu) score += 6;

    const expCount = (resume.experience || []).length;
    if (expCount >= 2) score += 10;
    else if (expCount >= 1) score += 5;

    const topSchools = ['北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学', '南京大学', '华中科技大学', '武汉大学', '中国美术学院'];
    const hasTopSchool = (resume.education || []).some(e => topSchools.some(s => e.school && e.school.includes(s)));
    if (hasTopSchool) score += 8;

    const expYears = this.estimateYears(resume);
    if (expYears >= 7) score += 10;
    else if (expYears >= 5) score += 7;
    else if (expYears >= 3) score += 4;

    if (resume.email) score += 2;
    if (resume.phone) score += 2;

    // Add a deterministic "random" factor based on name hash for variety
    const nameSum = (resume.name || '').split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    const variety = (nameSum % 15) - 5; // range: -5 to +9
    return Math.min(98, Math.max(25, score + variety));
  }

  // Estimate years of experience
  static estimateYears(resume) {
    let total = 0;
    (resume.experience || []).forEach(exp => {
      if (exp.startDate && exp.endDate) {
        const startY = parseInt(exp.startDate.split('-')[0]) || 0;
        const endY = parseInt(exp.endDate.split('-')[0]) || 0;
        if (startY && endY) total += Math.max(0, endY - startY);
      }
    });
    return total || 1;
  }

  // Generate AI summary
  static generateSummary(resume) {
    const parts = [];
    const expYears = this.estimateYears(resume);
    const skills = (resume.skills || []).join('、');

    parts.push(`${resume.name}拥有${expYears}年的${resume.position}相关经验`);
    if (skills) parts.push(`熟练掌握${skills}等技术`);

    const edu = (resume.education || [])[0];
    if (edu) parts.push(`${edu.school}${edu.degree}学历`);

    parts.push('简历结构清晰，经历完整');

    const score = this.scoreResume(resume);
    if (score >= 85) parts.push('综合评估：该候选人匹配度较高，建议优先安排面试');
    else if (score >= 65) parts.push('综合评估：该候选人基本符合要求，可纳入候选池');
    else parts.push('综合评估：该候选人部分条件不符，建议进一步评估');

    return parts.join('。');
  }

  // Generate auto tags from resume
  static generateTags(resume) {
    const tags = [];

    // Experience level
    const years = this.estimateYears(resume);
    if (years >= 7) tags.push('资深');
    else if (years >= 5) tags.push('高级');
    else if (years >= 3) tags.push('中级');
    else tags.push('初级');

    // Education
    const edu = (resume.education || [])[0];
    if (edu) {
      if (edu.degree && edu.degree.includes('硕士')) tags.push('硕士');
      else if (edu.degree && edu.degree.includes('博士')) tags.push('博士');
      else tags.push('本科');

      if (edu.school && /985|211|清华|北大|浙大|复旦|上海交大|南京|华中科技|武汉|哈工大|中国美院/.test(edu.school)) {
        tags.push('名校');
      }
    }

    // Industry from position
    if (resume.position) {
      const pos = resume.position;
      if (/前端|后端|Java|Python|测试|DevOps|运维|架构/.test(pos)) tags.push('技术');
      else if (/产品|经理|PM/.test(pos)) tags.push('产品');
      else if (/设计|UI|UX/.test(pos)) tags.push('设计');
      else if (/数据|分析/.test(pos)) tags.push('数据');
      else if (/销售|市场|运营/.test(pos)) tags.push('业务');
    }

    // Skill areas
    const skills = (resume.skills || []).join(' ');
    if (/React|Vue|Angular|前端|CSS|HTML|JavaScript/.test(skills)) tags.push('前端');
    if (/Java|Spring|后端|Python|Go|Rust|C\+\+|Node/.test(skills)) tags.push('后端');
    if (/AI|机器|深度|NLP|TensorFlow|PyTorch/.test(skills)) tags.push('AI');
    if (/Docker|K8s|Kubernetes|AWS|云|DevOps|CI/.test(skills)) tags.push('云原生');
    if (/SQL|数据|分析|Tableau|BI|Python/.test(skills)) tags.push('数据');

    return [...new Set(tags)];
  }

  // Extract education + experience tags for table display
  static generateBackgroundTags(resume) {
    const tags = [];
    const edu = (resume.education || [])[0];
    if (edu) {
      if (edu.school) {
        const short = edu.school.replace('大学','').replace('学院','').substring(0,6);
        tags.push(short);
      }
      if (edu.degree) {
        const d = edu.degree;
        const deg = d.includes('博士') ? '博' : d.includes('硕士') ? '硕' : d.includes('本科') ? '本' : d.includes('大专') ? '专' : d.includes('中专') ? '中' : d.includes('高中') ? '高' : d.substring(0,1);
        tags.push(deg);
      }
    }
    const years = this.estimateYears(resume);
    tags.push(years + '年');
    return tags;
  }
}

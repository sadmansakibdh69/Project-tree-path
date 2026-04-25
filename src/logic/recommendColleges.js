export function recommendColleges(answers, colleges) {
  return colleges
    .map((college) => {
      let score = 50;
      let reasons = [];

      if (college.strengths.includes(answers.interest)) {
        score += 20;
        reasons.push("it matches your main interest");
      }

      if (answers.location === college.location || answers.location === "anywhere") {
        score += 12;
        reasons.push("the location fits your preference");
      }

      if (college.strengths.includes(answers.goal)) {
        score += 10;
        reasons.push("it supports your main goal");
      }

      if (college.support.includes(answers.support)) {
        score += 8;
        reasons.push("it has the type of support you want");
      }

      if (answers.gpa === "support" && college.type === "community") {
        score += 7;
        reasons.push("a community college path can give you a stronger start");
      }

      if (answers.gpa === "strong" && college.type === "senior") {
        score += 7;
        reasons.push("your grades may fit a more competitive senior college path");
      }

      return {
        ...college,
        score: Math.min(score, 100),
        reason: `This college is a strong fit because ${reasons.join(", ")}.`
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

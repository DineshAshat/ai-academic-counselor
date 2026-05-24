const Groq = require("groq-sdk");

exports.handler = async function (event) {

  try {

    const body = JSON.parse(event.body);

    const message = body.message.toLowerCase();

    let customReply = null;

    /* NEGATIVE SENTIMENT */

if (
  message.includes("stress") ||
  message.includes("stressed") ||
  message.includes("sad") ||
  message.includes("depressed") ||
  message.includes("confused") ||
  message.includes("worried") ||
  message.includes("anxiety")
) {

  customReply = `
<h3>😊 Student Support Assistant</h3>

<p>
I understand that academic pressure can sometimes feel overwhelming.
</p>

<ul>
  <li>Take short study breaks</li>
  <li>Create a proper study schedule</li>
  <li>Focus on one subject at a time</li>
  <li>Talk with teachers or mentors</li>
  <li>Maintain proper sleep and health</li>
</ul>

<p>
Remember: Consistency is more important than perfection.
</p>
`;
}

/* POSITIVE SENTIMENT */

 if (
  message.includes("happy") ||
  message.includes("motivated") ||
  message.includes("excited")
) {

  customReply = `
<h3>🚀 Motivation Booster</h3>

<p>
Great to hear that you're feeling positive and motivated!
</p>

<ul>
  <li>Continue learning consistently</li>
  <li>Practice projects regularly</li>
  <li>Improve communication skills</li>
  <li>Keep upgrading your technical skills</li>
</ul>

<p>
You're moving in the right direction toward success.
</p>
`;
}

    /* AI COURSES */

    if (
      message.includes("ai") ||
      message.includes("artificial intelligence")
    ) {

     customReply = `
<h3>📘 Recommended Courses for AI Career</h3>

<ul>
  <li>Python Programming</li>
  <li>Machine Learning</li>
  <li>Deep Learning</li>
  <li>Data Science</li>
  <li>Artificial Intelligence</li>
  <li>Mathematics for AI</li>
  <li>Neural Networks</li>
</ul>

<h3>🎯 Suggested Skills</h3>

<ul>
  <li>Python</li>
  <li>TensorFlow</li>
  <li>Problem Solving</li>
  <li>Statistics</li>
</ul>
`;
    }

    /* WEB DEVELOPMENT */

    else if (
      message.includes("web development") ||
      message.includes("frontend") ||
      message.includes("react")
    ) {

      customReply = `
<h3>🌐 Recommended Courses for Web Development</h3>

<ul>
  <li>HTML & CSS</li>
  <li>JavaScript</li>
  <li>React.js</li>
  <li>Node.js</li>
  <li>Database Management</li>
  <li>UI/UX Design</li>
  <li>API Development</li>
</ul>

<h3>🎯 Suggested Skills</h3>

<ul>
  <li>React.js</li>
  <li>Responsive Design</li>
  <li>REST APIs</li>
  <li>GitHub</li>
</ul>
`;
    }

    /* DATA SCIENCE */

    else if (
      message.includes("data science")
    ) {

     customReply = `
<h3>📊 Recommended Courses for Data Science</h3>

<ul>
  <li>Python</li>
  <li>Statistics</li>
  <li>Data Analytics</li>
  <li>Machine Learning</li>
  <li>Data Visualization</li>
  <li>SQL</li>
  <li>Big Data</li>
</ul>

<h3>🎯 Suggested Skills</h3>

<ul>
  <li>Pandas</li>
  <li>NumPy</li>
  <li>Power BI</li>
  <li>SQL</li>
</ul>
`;
    }

    if (customReply) {

      return {
        statusCode: 200,

        body: JSON.stringify({
          reply: customReply,
        }),
      };
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const chatCompletion =
      await groq.chat.completions.create({

        messages: [
          {
            role: "system",
            content:
              "You are an AI academic counselor chatbot for students.",
          },

          {
            role: "user",
            content: body.message,
          },
        ],

        model: "llama-3.1-8b-instant",
      });

    return {
      statusCode: 200,

      body: JSON.stringify({
        reply:
          chatCompletion.choices[0].message.content,
      }),
    };

  } catch (error) {

    console.log(error);

    return {
      statusCode: 500,

      body: JSON.stringify({
        error: error.message,
      }),
    };
  }
};
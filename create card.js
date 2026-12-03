
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}');
    const { cardholderId, spendingLimitAmount = 5000 } = payload;

    if (!cardholderId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing cardholderId' }),
      };
    }

    const card = await stripe.issuing.cards.create({
      cardholder: cardholderId,
      currency: 'usd',
      type: 'virtual',
      status: 'active',
      spending_controls: {
        spending_limits: [{ amount: Number(spendingLimitAmount), interval: 'per_authorization' }],
      },
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, card }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};


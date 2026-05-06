const getRegistrationTemplate = (name) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #f9f9f9;">
        <h2 style="color: #00f3ff; text-align: center;">Welcome to CamWorld!</h2>
        <p>Dear ${name},</p>
        <p>Thank you for registering with <strong>CamWorld Security Solutions</strong>. Your account has been successfully created.</p>
        <p>You can now explore our wide range of CCTV products and security services.</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/login" style="background-color: #00f3ff; color: #000; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Login to Your Account</a>
        </div>
        <p>If you have any questions, feel free to reply to this email.</p>
        <p>Stay Secure,<br>The CamWorld Team</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #777; text-align: center;">&copy; 2026 CamWorld Security. All rights reserved.</p>
    </div>
    `;
};

const getOrderConfirmationTemplate = (order) => {
    const itemsList = order.orderItems.map(item => `
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.qty}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toLocaleString('en-IN')}</td>
        </tr>
    `).join('');

    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fff;">
        <h2 style="color: #00f3ff; text-align: center;">Order Confirmed!</h2>
        <p>Order ID: <strong>#${order._id}</strong></p>
        <p>Thank you for your order. We are processing it and will notify you once it's shipped.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <thead>
                <tr style="background-color: #f8f8f8;">
                    <th style="padding: 10px; text-align: left;">Item</th>
                    <th style="padding: 10px; text-align: center;">Qty</th>
                    <th style="padding: 10px; text-align: right;">Price</th>
                </tr>
            </thead>
            <tbody>
                ${itemsList}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Subtotal</td>
                    <td style="padding: 10px; text-align: right;">₹${(order.itemsPrice || 0).toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Tax</td>
                    <td style="padding: 10px; text-align: right;">₹${(order.taxPrice || 0).toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Shipping</td>
                    <td style="padding: 10px; text-align: right;">₹${(order.shippingPrice || 0).toLocaleString('en-IN')}</td>
                </tr>
                ${order.discountPrice > 0 ? `
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold; color: green;">Discount</td>
                    <td style="padding: 10px; text-align: right; color: green;">-₹${order.discountPrice.toLocaleString('en-IN')}</td>
                </tr>
                ` : ''}
                <tr style="font-size: 18px; font-weight: bold;">
                    <td colspan="2" style="padding: 10px; text-align: right;">Total</td>
                    <td style="padding: 10px; text-align: right; color: #00f3ff;">₹${order.totalPrice.toLocaleString('en-IN')}</td>
                </tr>
            </tfoot>
        </table>

        <div style="margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-radius: 5px;">
            <p style="margin: 0; font-weight: bold;">Shipping To:</p>
            <p style="margin: 5px 0 0 0;">${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}</p>
        </div>

        <p style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/order/${order._id}" style="background-color: #00f3ff; color: #000; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Order Details</a>
        </p>
    </div>
    `;
};

const getStatusUpdateTemplate = (order, status) => {
    let statusColor = '#fbbf24';
    let statusText = status.toUpperCase();
    let message = `Your order status has been updated to ${statusText}.`;

    if (status === 'shipped') {
        statusColor = '#60a5fa';
        message = 'Great news! Your order has been shipped and is on its way.';
    } else if (status === 'delivered') {
        statusColor = '#10b981';
        message = 'Success! Your order has been delivered.';
    } else if (status === 'cancelled') {
        statusColor = '#ef4444';
        message = 'Your order has been cancelled.';
    } else if (status === 'returned') {
        statusColor = '#6b7280';
        message = 'Your order return has been processed.';
    }

    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: ${statusColor}; text-align: center;">Order Status Update</h2>
        <p>Order ID: <strong>#${order._id}</strong></p>
        <p style="font-size: 16px;">${message}</p>
        <p>Current Status: <span style="font-weight: bold; color: ${statusColor};">${statusText}</span></p>
        
        <p style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/order/${order._id}" style="background-color: #00f3ff; color: #000; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Track Your Order</a>
        </p>
    </div>
    `;
};

const getServiceUpdateTemplate = (request) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #00f3ff; text-align: center;">Service Request Update</h2>
        <p>Request ID: <strong>#${request._id}</strong></p>
        <p>Service: <strong>${request.serviceType}</strong></p>
        <p>Professional assigned: <strong>${request.assignedProfessional || 'Pending'}</strong></p>
        <p>The status of your service request has been updated to: <span style="font-weight: bold; color: #fbbf24;">${request.status.toUpperCase()}</span></p>
        
        <p style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/services/${request._id}" style="background-color: #00f3ff; color: #000; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Details</a>
        </p>
    </div>
    `;
};

const getRefundUpdateTemplate = (refund, order) => {
    let statusColor = '#fbbf24';
    let message = `Your refund request for order #${order._id} has been received and is being processed.`;

    if (refund.status === 'approved') {
        statusColor = '#10b981';
        message = `Good news! Your refund request for order #${order._id} has been approved. Our team will contact you for product pickup.`;
    } else if (refund.status === 'rejected') {
        statusColor = '#ef4444';
        message = `We regret to inform you that your refund request for order #${order._id} was not approved. Reason: ${refund.rejectionReason || 'Does not meet our policy criteria'}.`;
    } else if (refund.status === 'completed') {
        statusColor = '#00f3ff';
        message = `Your refund/replacement for order #${order._id} has been successfully completed.`;
    }

    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: ${statusColor}; text-align: center;">Refund Request Update</h2>
        <p>Order ID: <strong>#${order._id}</strong></p>
        <p style="font-size: 16px;">${message}</p>
        <p>Current Status: <span style="font-weight: bold; color: ${statusColor};">${refund.status.toUpperCase()}</span></p>
        
        <div style="margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 5px;">
            <p style="margin: 0;"><strong>Request Type:</strong> ${refund.type.toUpperCase()}</p>
            <p style="margin: 5px 0 0 0;"><strong>Amount:</strong> ₹${refund.refundAmount.toLocaleString('en-IN')}</p>
        </div>

        <p style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/my-refunds" style="background-color: #00f3ff; color: #000; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Refund Status</a>
        </p>
    </div>
    `;
};

const getResetPasswordTemplate = (name, resetUrl) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #f9f9f9;">
        <h2 style="color: #00f3ff; text-align: center;">Reset Your Password</h2>
        <p>Dear ${name},</p>
        <p>We received a request to reset your password for your <strong>CamWorld Security</strong> account. Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #00f3ff; color: #000; padding: 14px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>This link will expire in <strong>20 minutes</strong> for your security.</p>
        <p>If you did not request this, please ignore this email or contact support if you have concerns.</p>
        <p>Stay Secure,<br>The CamWorld Team</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 11px; color: #999; text-align: center;">If the button above doesn't work, copy and paste this link into your browser:<br>${resetUrl}</p>
    </div>
    `;
};

const getResetPasswordOTPTemplate = (name, otp) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eee; border-radius: 15px; background-color: #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        <h2 style="color: #000; text-align: center; font-weight: 900; letter-spacing: -1px;">Reset Your Password</h2>
        <p style="color: #555; line-height: 1.6;">Hello <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">We received a request to reset your password for your <strong>CamWorld Security</strong> account. Please use the following 6-digit OTP code to reset your password:</p>
        
        <div style="text-align: center; margin: 35px 0;">
            <div style="background-color: #0f172a; color: #00e1ff; font-size: 38px; font-weight: 900; letter-spacing: 12px; padding: 25px 40px; border-radius: 15px; display: inline-block; border: 2px solid #00e1ff; box-shadow: 0 10px 25px rgba(0, 225, 255, 0.15);">
                ${otp}
            </div>
        </div>

        <div style="background-color: #fff9db; padding: 15px; border-radius: 10px; border-left: 4px solid #fab005; margin-bottom: 25px;">
            <p style="margin: 0; font-size: 13px; color: #856404; font-weight: bold;">Security Notice:</p>
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #856404;">This code will expire in <strong>10 minutes</strong>. If you did not request a password reset, please ignore this email or contact support.</p>
        </div>
        
        <p style="color: #555; line-height: 1.6;">Stay Secure,<br>The CamWorld Engineering Team</p>
    </div>
    `;
};

const getVerificationOTPTemplate = (name, otp) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eee; border-radius: 15px; background-color: #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        <h2 style="color: #000; text-align: center; font-weight: 900; letter-spacing: -1px;">Verify Your Email</h2>
        <p style="color: #555; line-height: 1.6;">Hello <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">Welcome to <strong>CamWorld Security</strong>. Please use the following 6-digit verification code to complete your registration:</p>
        
        <div style="text-align: center; margin: 35px 0;">
            <div style="background-color: #0f172a; color: #00e1ff; font-size: 38px; font-weight: 900; letter-spacing: 12px; padding: 25px 40px; border-radius: 15px; display: inline-block; border: 2px solid #00e1ff; box-shadow: 0 10px 25px rgba(0, 225, 255, 0.15);">
                ${otp}
            </div>
        </div>

        <div style="background-color: #fff9db; padding: 15px; border-radius: 10px; border-left: 4px solid #fab005; margin-bottom: 25px;">
            <p style="margin: 0; font-size: 13px; color: #856404; font-weight: bold;">Security Notice:</p>
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #856404;">This code will expire in <strong>10 minutes</strong>. If you did not sign up for CamWorld, please ignore this email.</p>
        </div>
        
        <p style="color: #555; line-height: 1.6;">Stay Secure,<br>The CamWorld Engineering Team</p>
        <hr style="border: 0; border-top: 1px solid #f0f0f0; margin: 25px 0;">
        <p style="font-size: 11px; color: #aaa; text-align: center;">Need help? Contact our support team directly at support@camworld.com</p>
    </div>
    `;
};

const getVerificationLinkTemplate = (name, url) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eee; border-radius: 15px; background-color: #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        <h2 style="color: #000; text-align: center; font-weight: 900; letter-spacing: -1px;">Verify Your Email Address</h2>
        <p style="color: #555; line-height: 1.6;">Hello <strong>${name}</strong>,</p>
        <p style="color: #555; line-height: 1.6;">Thank you for joining <strong>CamWorld Security</strong>. To complete your registration and activate your account, please click the button below:</p>
        
        <div style="text-align: center; margin: 35px 0;">
            <a href="${url}" style="background-color: #0f172a; color: #00e1ff; font-size: 18px; font-weight: 900; padding: 18px 40px; text-decoration: none; border-radius: 15px; display: inline-block; border: 2px solid #00e1ff; box-shadow: 0 10px 25px rgba(0, 225, 255, 0.15);">
                VERIFY MY EMAIL
            </a>
        </div>

        <div style="background-color: #fff9db; padding: 15px; border-radius: 10px; border-left: 4px solid #fab005; margin-bottom: 25px;">
            <p style="margin: 0; font-size: 13px; color: #856404; font-weight: bold;">Security Notice:</p>
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #856404;">This link will expire in <strong>24 hours</strong>. If you did not sign up for CamWorld, you can safely ignore this email.</p>
        </div>
        
        <p style="color: #555; line-height: 1.6;">Stay Secure,<br>The CamWorld Engineering Team</p>
        <hr style="border: 0; border-top: 1px solid #f0f0f0; margin: 25px 0;">
        <p style="font-size: 11px; color: #aaa; text-align: center;">If the button doesn't work, copy and paste this link: <br> ${url}</p>
    </div>
    `;
};

module.exports = {
    getRegistrationTemplate,
    getOrderConfirmationTemplate,
    getVerificationOTPTemplate,
    getStatusUpdateTemplate,
    getServiceUpdateTemplate,
    getRefundUpdateTemplate,
    getRefundUpdateTemplate,
    getResetPasswordTemplate,
    getResetPasswordOTPTemplate,
    getVerificationLinkTemplate
};

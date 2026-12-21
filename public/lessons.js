const topics = ['Sinh hoạt hằng ngày', 'Du lịch', 'Công việc', 'Giao tiếp'].map(
  t
);
const words = `morning|ˈmɔrnɪŋ|buổi sáng|I go for a walk every morning.
breakfast|ˈbrekfəst|bữa sáng|What do you have for breakfast?
early|ˈɝli|sớm|I wake up early on weekdays.
usually|ˈjuʒuəli|thường xuyên|We usually eat at home.
coffee|ˈkɔfi|cà phê|Would you like some coffee?
kitchen|ˈkɪtʃən|nhà bếp|The cups are in the kitchen.
ready|ˈredi|sẵn sàng|Are you ready to go?
quiet|ˈkwaɪət|yên tĩnh|My street is quiet at night.
neighbor|ˈneɪbɚ|hàng xóm|My neighbor has a little dog.
evening|ˈivnɪŋ|buổi tối|See you this evening.
ticket|ˈtɪkɪt|vé|How much is a train ticket?
station|ˈsteɪʃən|nhà ga|Is the station near here?
luggage|ˈlʌɡɪdʒ|hành lý|Can I leave my luggage here?
flight|flaɪt|chuyến bay|Our flight leaves at noon.
passport|ˈpæspɔrt|hộ chiếu|May I see your passport?
journey|ˈdʒɝni|hành trình|Have a safe journey.
platform|ˈplætfɔrm|sân ga|The train leaves from platform five.
arrive|əˈraɪv|đến nơi|When will we arrive?
explore|ɪkˈsplɔr|khám phá|Let's explore the old town.
abroad|əˈbrɔd|ở nước ngoài|I want to study abroad.
meeting|ˈmitɪŋ|cuộc họp|The meeting starts at ten.
deadline|ˈdedlaɪn|hạn chót|Can we extend the deadline?
schedule|ˈskedʒul|lịch trình|Let me check my schedule.
project|ˈprɑdʒekt|dự án|We finished the project yesterday.
client|ˈklaɪənt|khách hàng|The client called this morning.
report|rɪˈpɔrt|báo cáo|Please send me the report.
colleague|ˈkɑliɡ|đồng nghiệp|My colleague speaks French.
prepare|prɪˈper|chuẩn bị|We need to prepare for the meeting.
improve|ɪmˈpruv|cải thiện|How can we improve our service?
feedback|ˈfidbæk|ý kiến phản hồi|Thank you for your feedback.
suggest|səˈdʒest|đề xuất|What do you suggest?
agree|əˈɡri|đồng ý|I agree with you.
explain|ɪkˈspleɪn|giải thích|Can you explain that again?
repeat|rɪˈpit|nhắc lại|Could you repeat the question?
invite|ɪnˈvaɪt|mời|Let's invite them to dinner.
prefer|prɪˈfɝ|thích hơn|I prefer tea to coffee.
perhaps|pɚˈhæps|có lẽ|Perhaps we can meet tomorrow.
instead|ɪnˈsted|thay vào đó|Let's walk instead.
promise|ˈprɑmɪs|hứa|I promise to call you.
confident|ˈkɑnfədənt|tự tin|I feel confident when I speak English.`
  .split('\n')
  .map((line, i) => {
    const [en, ipa, vi, ex] = line.split('|');
    return { en, ipa, vi, ex, topic: topics[Math.floor(i / 10)] };
  });

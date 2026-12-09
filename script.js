var clockAngle = 0;
var aliceSize = 1;
var night = false;

var $poster = $('.poster');
var $clock = $('.clock');
var $lightToggle = $('.light-toggle');
var $lightPull = $('.light-pull');

function setClock(angle) {
  angle = Math.max(0, Math.min(180, angle));
  if (angle >= 177) angle = 180;
  clockAngle = angle;
  var tea = angle === 180;
  var totalMinutes = Math.round(angle * 2);
  var hours = 12 + Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;
  var time = hours + ':' + (minutes < 10 ? '0' : '') + minutes;
  if (angle > 15) $poster.addClass('has-turned');
  $('.hour').css('transform', 'rotate(' + angle + 'deg)');
  $('.hand').css('transform', 'rotate(' + ((angle * 12) % 360) + 'deg)');
  $('.speed').text(time);

  if ($poster.hasClass('at-tea') !== tea) {
    $poster.toggleClass('at-tea', tea).css('--scene-progress', tea ? 1 : 0);
    $('.tea-scene').attr('aria-hidden', String(!tea));
    $('.alice-float').attr('aria-hidden', String(tea));
    $lightToggle.attr('tabindex', tea ? '0' : '-1');
    if (tea) $('.status').text('오후 6시. 시간이 멈춘 정원의 티타임이 열렸습니다.');
  }
  $clock.attr({
    'aria-valuenow': Math.round(angle),
    'aria-valuetext': time + (tea ? ', 정원 티타임' : ', 토끼굴')
  });
}

function changeSize(amount, button) {
  $poster.addClass('has-tasted');
  aliceSize = Math.max(0.42, Math.min(1.5, aliceSize + amount));
  $('.alice-scale, .tea-alice .cast-art').css('transform', 'scale(' + aliceSize + ')');
  $('.treat').removeClass('picked').attr('aria-pressed', 'false');
  $(button).addClass('picked').attr('aria-pressed', 'true');

  var message = '조각난 꿈 사이로, 아래로 아래로…';
  if (aliceSize < 1) message = '한 모금에, 앨리스가 작아졌어요.';
  if (aliceSize > 1) message = '한 입에, 앨리스가 커졌어요.';
  $('.size-note, .status').text(message);
}

function switchLight() {
  $poster.addClass('has-lit');
  night = !night;
  $poster.toggleClass('garden-night', night);
  $lightToggle.attr('aria-pressed', String(night));
  $lightToggle.attr(
    'aria-label',
    night
      ? '전등 줄을 아래로 당겨 정원을 낮으로 바꾸기'
      : '전등 줄을 아래로 당겨 정원을 밤으로 바꾸기'
  );
  if (night) {
    $('.pull-instruction').html('ONCE MORE<small>한 번 더 당겨보세요</small>');
    $('.tea-caption').html(
      'A little <em>starlit tea.</em><small>별빛 아래, 끝나지 않는 티타임.</small>'
    );
    $('.status').text('밤이 되었습니다. 다시 당기면 낮으로 돌아옵니다.');
  } else {
    $('.pull-instruction').html('PULL ME<small>살짝 당겨보세요</small>');
    $('.tea-caption').html(
      "It's always <em>tea time.</em><small>시간이 멈춘 오후 6시, 끝나지 않는 티타임.</small>"
    );
    $('.status').text('낮의 정원으로 돌아왔습니다.');
  }
}

$(function () {
  setClock(0);
  $('.drink').click(function () {
    changeSize(-0.25, this);
  });
  $('.eat').click(function () {
    changeSize(0.25, this);
  });
  $('.time-reset').click(function () {
    setClock(0);
  });
  if (document.readyState === 'complete') startArrival();
  else $(window).one('load', startArrival);
});

function startArrival() {
  $poster.addClass('intro-bounce');
}

$(function () {

  var turning = false;
  var previousAngle = 0;
  var clockBox;
  function pointerAngle(event) {
    var box = clockBox;
    var x = (event.clientX - box.left - box.width / 2) / box.width;
    var y = (event.clientY - box.top - box.height / 2) / box.height;
    return (Math.atan2(y, x) * 180) / Math.PI;
  }
  $clock.on('pointerdown', function (event) {
    if (event.button !== 0) return;
    clockBox = this.getBoundingClientRect();
    turning = true;
    previousAngle = pointerAngle(event);
    this.setPointerCapture(event.originalEvent.pointerId);
    this.focus();
    event.preventDefault();
  });
  $clock.on('pointermove', function (event) {
    if (!turning) return;
    var angle = pointerAngle(event);
    var change = angle - previousAngle;

    if (change > 180) change -= 360;
    if (change < -180) change += 360;
    setClock(clockAngle + change);
    previousAngle = angle;
  });
  $clock.on('pointerup pointercancel lostpointercapture', function () {
    turning = false;
  });
  $clock.on('keydown', function (event) {
    var angle = clockAngle;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') setClock(angle + 15);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') setClock(angle - 15);
    else if (event.key === 'Home') setClock(0);
    else if (event.key === 'End') setClock(180);
    else return;
    event.preventDefault();
  });

  var startY = 0;
  var distance = 0;
  var pulling = false;
  var dragged = false;
  $lightToggle.on('pointerdown', function (event) {
    if (event.button !== 0) return;
    startY = event.clientY;
    distance = 0;
    dragged = false;
    pulling = true;
    this.setPointerCapture(event.originalEvent.pointerId);
  });
  $lightToggle.on('pointermove', function (event) {
    if (!pulling) return;
    distance = Math.max(0, Math.min(80, event.clientY - startY));
    if (distance > 7) dragged = true;
    $lightPull.css({
      '--pull-distance': distance + 'px',
      '--cord-stretch': 1 + distance / 145
    });
  });
  $lightToggle.on('pointerup pointercancel', function (event) {
    if (!pulling) return;
    pulling = false;
    if (event.type === 'pointerup' && distance >= 28) switchLight();
    $lightPull.css({ '--pull-distance': '0px', '--cord-stretch': 1 });
  });
  $lightToggle.click(function (event) {
    if (!dragged || event.originalEvent.detail === 0) switchLight();
    dragged = false;
  });
});

function tl_webhooks(){
	select_menu('tl_webhooks');

	var str = 'func=tl_webhooks';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('#body').html(html);
		}
	});

	
	search_object();
}

function tl_webhook_del(id){
	if (!confirm('Вы уверены?')) return;

	var str = 'func=tl_webhook_del&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			tl_webhooks();
		}
	});

	
	search_object();
}

function tl_webhook(id){
	select_menu('tl_webhooks');

	var str = 'func=tl_webhook&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('#body').html(html);
		}
	});

	
	search_object();
}


function objects(){
	select_menu('obj_menu');
	var id_rights = parseInt($('*[data-id-rights]').attr('data-id-rights'));
	var html = '<ul class="nav nav-tabs nav-justified menu-object"><li class="li-object" onclick="search_object()"><a><i class="fa fa-home"></i> Объекты</a></li><li class="li-no-price" onclick="find_object_no_price()"><a><i class="fa fa-warning"></i> Нет цен</a></li><li class="li-promo" onclick="menu_all_promotions()"><a><i class="fa fa-star"></i> Акции</a></li><li class="li-rating" onclick="view_all_rating()"><a><i class="fa fa-comments-o"></i> Отзывы</a></li></ul><div class="data-object" style="padding-top: 10px"></div><div class="clearfix"></div>';
	if (id_rights > 3) {
		html = '<ul class="nav nav-tabs nav-justified menu-object"><li class="li-object" onclick="search_object()"><a><i class="fa fa-home"></i> Объекты</a></li><li class="li-no-price" onclick="find_object_no_price()"><a><i class="fa fa-warning"></i> Нет цен</a></li><li class="li-reservation" onclick="search_object_reservation()"><a><i class="fa fa-calendar"></i> Блоки мест</a></li><li class="li-search-reservation" onclick="show_form_search_engine_reservation()"><a><i class="fa fa-search-plus"></i> Поиск</a></li><li class="li-promo" onclick="menu_all_promotions()"><a><i class="fa fa-star"></i> Акции</a></li><li class="li-rating" onclick="view_all_rating()"><a><i class="fa fa-comments-o"></i> Отзывы</a></li><li class="li-commission" onclick="view_all_commission_object()"><a><i class="fa fa-percent"></i> Вознаграждение</a></li></ul><div class="data-object" style="padding-top: 10px"></div><div class="clearfix"></div>';
	}
	$('#body').html(html);
	search_object();
}

function search_object(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-object').addClass('active');
	var str = 'func=show_head_page_object';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
		}
	});
	show_loader_element('.data-object');
}

function find_object_no_price(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-no-price').addClass('active');
	var str = 'func=find_object_no_price';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
		}
	});
	show_loader_element('.data-object');
}

function search_object_reservation(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-reservation').addClass('active');
	var str = 'func=search_object_reservation';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html).append('<div class="clearfix"></div><div class="object-qouta-reserv" style="margin-top: 20px"></div>');
			select_objects_quota();
		}
	});
	show_loader_element('.data-object');
}

function view_all_rating(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-rating').addClass('active');
	var str = 'func=show_review_rating';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
		}
	});
	show_loader_element('.data-object');
}

function search_rating(){
	var id_obj = $('.id-object').attr('name');
	var manager = $('#all_manager').val();
	var str = 'func=search_rating&id_obj=' + id_obj + '&manager=' + manager;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('#rating-html').html(html);
		}
	});
	show_loader_element('#rating-html');
}

function find_object(head){
	var str = 'func=find_object&head=' + head;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.result-object').html(html);
		}
	});
}

function find_object_by_region(id){
	$('.div-country .well-sm').removeClass('well-success');
	$('.div-region .well-sm').removeClass('well-success');
	$('.div-region .region-'+id).addClass('well-success');
	var str = 'func=find_object&region=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.result-object').html(html);
		}
	});
}

function find_object_by_country(id){
	$('.div-region .well-sm').removeClass('well-success');
	$('.div-country .well-sm').removeClass('well-success');
	$('.div-country .country-'+id).addClass('well-success');
	var str = 'func=find_object&country=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.result-object').html(html);
		}
	});
}

function find_object_by_direction(id){
	$('.div-direction .well-sm').removeClass('well-success');
	$('.div-direction .direction-'+id).addClass('well-success');
	var str = 'func=find_object&direction=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.div-object').html(html);
		}
	});
}

function view_object(id, type){
	remove_all_windows();
	save_old_html_for_back();
	var str = 'func=select_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
			view_description_object(id);

			$('.update').on('change', function() {
               var form = $(this).closest('form');
               var data = form.serializeArray();
               update_commission_object(form.data('object-id'));
            });
		}
	});
}

function select_object_on_request(id, name){
	if (id==-1) alert('Объект уже привязан к другому аккаунту'); 
	else {
		$('.same_name_objects input').prop('checked', false);
		$('.same_name_objects').append('<input type="radio" checked="checked" name="id_object" value="'+id+'"> '+name+'<br>');
		$('#find').remove();
	}
}

function tl_webhook_save_params(id) {
	let name = $('#name_object').val();
	let id_type = $('#type_object option:selected').val();
	let id_direction = $('#direction-object option:selected').val();
	let id_reg = $('#object_region option:selected').val();
	let region_direction_id = $('#region_direction_id option:selected').val();

	if (name.trim() !== '' && id_type>0 && id_direction>0 && id_reg>0) {
		$('#body').html('<br><center><img src="/CRM/images/ajax-loader.gif"></center>');
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			dataType: 'json',
			data: {
				func: 'tl_webhook_save_params',
				id: id,
				name: name,
				id_type: id_type,
				id_direction: id_direction,
				id_reg: id_reg,
				region_direction_id: region_direction_id
			},
			success: function(response){
				if (response && response.success) {
					tl_webhook(id);
				} else {
					alert(response && response.message ? response.message : 'Не удалось сохранить параметры объекта');
					tl_webhook(id);
				}
			},
			error: function(){
				alert('Ошибка соединения при сохранении параметров объекта');
				tl_webhook(id);
			}
		});	
	} else {
		alert('Заполните Имя объекта и выберите Тип, Направление и Регион для нового объекта')
	}
}

function tl_webhook_work(id) {
	if (confirm('Вы уверены?')) {
		$('#body').html('<br><center><img src="/CRM/images/ajax-loader.gif"></center>');
		var str = 'func=tl_webhook_work&id=' + id;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(html){
				if (typeof html === 'string' && html.indexOf('TL_WEBHOOK_ERROR:') === 0) {
					alert(html.replace('TL_WEBHOOK_ERROR:', ''));
				}
				tl_webhook(id);
			}
		});	
	}
}

function tl_webhook_del_obj(id) {
	var str = 'func=tl_webhook_del_obj&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			tl_webhook(id);
		}
	});	
}

function set_object_for_webhook(id, type) {
	remove_all_windows();
	var str = 'func=set_object_for_webhook&id_webhook='+$('#id_webhook').html()+'&id_obj=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			tl_webhook($('#id_webhook').html());
		}
	});	
}

function edit_object_info(id){
	remove_all_windows();
	var str = 'func=edit_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
		}
	});
}

function object_agency_report(id){
	remove_all_windows();
	var months = '';
	var years = [];
  var mdate = new Date();
  var i;
	for(i = mdate.getFullYear()-3; i <= mdate.getFullYear(); i++) {
		if(i === mdate.getFullYear()) {
      years += '<option class="form-control" value="'+i+'" selected>'+i+'</option>';
    }
		else {
      years += '<option class="form-control" value="'+i+'">'+i+'</option>';
    }
	}

	var monthAr = [
		null,
		'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
		'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
		'Декабрь'
  ];

	for(i = 1; i < 13; i++) {
		if(i === mdate.getMonth()+1) {
      months += '<option class="form-control" value="'+i+'" selected>'+monthAr[i]+'</option>';
    }
		else {
      months += '<option class="form-control" value="'+i+'">'+monthAr[i]+'</option>';
    }
	}

	var modal = '<div class="modal fade">'+
								'<div class="modal-dialog">'+
  								'<div class="modal-content">'+
										'<div class="modal-header">' +
      								'<button type="button" class="close" data-dismiss="modal" aria-label="Close"><i class="fa fa-times"></i></button>' +
      								'<h4 class="modal-title">Отчет агента за месяц</h4>' +
										'</div>' +
      							'<div class="modal-body form-horizontal">' +
											'<div class="form-group">' +
												'<div class="col-md-6">'+
													'<label class="control-label">Месяц</label>' +
													'<select class="form-control" id="agency-report-month">'+
														months +
													'</select>'+
												'</div>'+
												'<div class="col-md-6">'+
													'<label class="control-label">Год</label>' +
													'<select class="form-control" id="agency-report-year">'+
															years +
													'</select>'+
												'</div>'+
											'</div>'+
										'</div>' +
										'<div class="modal-footer text-center">' +
												'<button type="button" class="btn btn-success btn-sm" onclick="object_agency_report_generate('+id+')"><i class="fa fa-check"></i> Сформировать</button>' +
										'</div>' +
									'</div>'+
								'</div>' +
							'</div>';
	show_modal(modal);
}

function object_agency_report_generate(id) {
	var month = $('#agency-report-month').val();
	var year = $('#agency-report-year').val();
	window.open('./document.php?func=object_agency_report&id='+id+"&year="+year+"&month="+month,"_blank");
  remove_all_windows();
}

function add_new_contact_object(type){
	if(type == "telephone")
		icon = "<i class='fa fa-phone'></i>";
	else
		icon = "@";
	var value = $('.'+type+' .new .value').val();
	var note = $('.'+type+' .new .note').val();
	$('.'+type+' .new .value').val('');
	$('.'+type+' .new .note').val('');
	var html = "<div class='object_infa'><div class='col-sm-5'><div class='input-group'><span class='input-group-addon'>" +icon+ "</span><input type='text' class='form-control value' value='" +value+ "' /></div></div><div class='col-sm-5'><input type='text' class='form-control note' value='" +note+ "' /></div><div class='col-sm-2'><button class='btn btn-danger btn-xs' onclick='$(this).parent().parent().remove()'><i class='fa fa-times-circle'></i> Удалить</button></div></div>";
	$('.'+type+' .new').before(html);
}

function save_object_info(id){
	var name = $('#full_name').val();
	var arrival = $('#arrival').val();
	var leaving = $('#leaving').val();
	var add_one_day = $('#add_one_day').val();
	var address = $('#address').val();
	var fax = $('#fax').val();
	var website = $('.object-website').val();
	var note_reward = $('.object-note-reward').val();
	var list = new Array();
	var index = 0;
	$('.telephone .object_infa').each(function(){
		var value = $(this).find('.value').val();
		var note = $(this).find('.note').val();
		if(value != ''){
			list[index] = new Object();
			list[index]['value'] = value;
			list[index]['note'] = note;
			index++;
		}
	});
	var  telephone = JSON.stringify(list);
	var list = new Array();
	var index = 0;
	$('.email .object_infa').each(function(){
		var value = $(this).find('.value').val();
		var note = $(this).find('.note').val();
		if(value != ''){
			list[index] = new Object();
			list[index]['value'] = value;
			list[index]['note'] = note;
			index++;
		}
	});
	var  email = JSON.stringify(list);
	var str = 'func=update_object_info&id=' + id + '&name=' + name + '&arrival=' + arrival + '&leaving=' + leaving + '&email=' + email + '&telephone=' + telephone + '&fax=' + fax + '&address=' + address + '&add_one_day=' + add_one_day + '&website=' + website + '&note_reward=' + note_reward;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(){
			view_object(id);
			show_alert('Объект изменен...');
		}
	});
}

function show_menu_object(id){
	var str = 'func=show_menu_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_div_buttons('object-active', html);
		}
	});
}

function edit_service_information_object(id){
	var str = 'func=edit_service_information_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_service_information_object(id){
	var info = $('.information-object').val();
	var str = 'func=update_service_information_object&id=' + id + '&info=' + info;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(){
			view_description_object(id);
			remove_all_windows();
			show_alert("Сохранено...");
		}
	});
}

function view_description_object(id){
	$('.nav-object .btn-success').removeClass('btn-success');
	$('.nav-object .desc-object').addClass('btn-success');
	var str = 'func=view_description_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('#infa_object').html(html);
		}
	});
}

function add_new_picture_object(id){
	var str = 'func=form_new_document';
	$.ajax({
		type: 'POST',
		data: str,
		url: 'mysql.php',
		success: function(html){
			show_modal(html);
			var button = $('#uploadButton'), interval;
			$.ajax_upload(button, {
				action : 'core/upload.php?func=upload_document',
				name : 'file',
				onSubmit : function(file, ext){
					this.disable();
				},
				onComplete : function(file, response){
					if(response == 1){
						show_warning('.new-document', 'Ошибка при загрузке файла.', false);
						this.enable();
					}else{
						var name = $('.name-document').val();
						var str = 'func=upload_new_image_object&file=' + response + '&id=' + id + '&name=' + name;
						$.ajax({
							url: 'mysql.php',
							type: 'POST',
							data: str,
							success: function(){
								remove_all_windows();
								view_description_object(id);
								show_alert('Картинка загружена...');
							}
						});

					}
				}
			});
		}
	});
}

function click_checkbox_room(id){
	if($('#check_'+id).prop('checked')){
		$('#tr_'+id).addClass('tr_active');
		$('#tr_'+id + ' select').show();
		$('#tr_'+id + ' .label_place').show();
		$('#tbl_price'+id).show();
	}else{
		$('#tr_'+id).removeClass('tr_active');
		$('#tr_'+id + ' select').hide();
		$('#tr_'+id + ' .label_place').hide();
		$('#tbl_price'+id).hide();
	}
	check_max_place();
}

function get_id_price(room){
	var answer = "";
	var select = $('#tr_'+room+' select').each(function(){
		if($('#tr_'+room).hasClass('tr_active')){
			var value = parseInt($(this).val());
			if(value > 0){
				if(answer)
					answer+= '=';
				var id = $(this).attr('id');
				answer+= id + '-' + value;
			}
		}
	});
	return answer;
}

function view_dates_price_object(id){
	$('.nav-object .btn-success').removeClass('btn-success');
	$('.nav-object .price-object').addClass('btn-success');
	show_loader_element('#infa_object');
	var str = 'func=view_dates_price_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('#infa_object').html(html);
			view_prices_object();
		}
	});
}

function edit_range_counter(id){
	var div = '#tc_'+id;
	var input = 'val_tc'+id;
	var price = $(div).html();
	var html = "<input type='text' class='form-control' id='" +input+ "' value='" +price+ "' onblur='update_range_counter(\"" +id+ "\")'>";
	$(div).html(html);
	$('#'+input).focus();
}

function update_range_counter(id){
	var counter = $('#val_tc'+id).val();
	var str = 'func=update_range_counter&id=' + id + '&counter=' + counter;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(){
			view_prices_object();
		}
	});
}

function update_price_manager(element, id_room, id_range, id_price){
	if(!id_price)
		id_price = "";
	var input = $(element);
	var value = input.val();
	var str = 'func=update_price_manager&id=' + id_price + '&room=' + id_room + '&range=' + id_range + '&price=' + value;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(value){
			input.val(value);
		}
	});
}

function edit_range_manager(id){
	var str = 'func=edit_range_manager&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_range_manager(id){
	var name = $('#range_name').val();
	var date = $('#range_date').val();
	var type = $('#range_type').val();
	var place = $('#range_place').val();
	var rate_plan_id = $('#price-range-rate-plan').val();
	var treatment = $('#treatment_type').val();
	name = name.replace(/\+/g, 'plus');
	var str = 'func=update_range_manager&name=' + name + '&date=' + date + '&id=' + id + '&type=' + type + '&place=' + place + '&treatment=' + treatment+'&rate_plan_id='+rate_plan_id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(value){
			remove_all_windows();
			if(value)
				$('#th_'+id).html(value);
			else
				view_prices_object(date);
		}
	});
}

function check_delete_range_manager(){
	var check = $('.check-delete').prop('checked');
	if(check == false)
		$('.btn-delete-range').attr('disabled', 'disabled');
	else
		$('.btn-delete-range').removeAttr('disabled');
}

function delete_range_manager(id){
	var str = 'func=delete_range_manager&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(){
			remove_all_windows();
			view_prices_object();
		}
	});
}

function add_new_range_manager(object){
	var date = $('.id-date-price').val();
	var rate_plan_id = $('.price-rate-plan').val();
	var str = 'func=edit_range_manager&object=' + object + '&date=' + date+'&rate_plan_id='+rate_plan_id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function save_range_manager(object){
	var name = $('#range_name').val();
	var date = $('#range_date').val();
	var type = $('#range_type').val();
	var place = $('#range_place').val();
	var treatment = $('#treatment_type').val();
	var rate_plan_id = $('#price-range-rate-plan').val();
	var str = 'func=save_range_manager&name=' + name + '&date=' + date + '&object=' + object + '&type=' + type + '&place=' + place+'&treatment='+treatment+'&rate_plan_id='+rate_plan_id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function (){
			remove_all_windows();
			view_prices_object(date);
		}
	});
}

function add_new_date_manager(id){
	var str = 'func=edit_date_price_manager&object=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function save_date_price_manager(id){
	submit_price_period('save_date_price_manager', id);
}

function submit_price_period(action, id){
	var start = $('.date-price #date-start').val();
	var end = $('.date-price #date-end').val();
	if (!start) return show_warning('.date-price', 'Введите дату начала', false);
	if (!end) return show_warning('.date-price', 'Введите дату окончания', false);

	try {
		start = $.datepicker.formatDate('yy-mm-dd', $.datepicker.parseDate('dd.mm.yy', start));
		end = $.datepicker.formatDate('yy-mm-dd', $.datepicker.parseDate('dd.mm.yy', end));
	} catch (error) {
		return show_warning('.date-price', 'Укажите корректные даты начала и окончания периода цен.', false);
	}
	if (end < start) {
		return show_warning('.date-price', 'Дата окончания не может быть раньше даты начала.', false);
	}

	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: {func: action, id: id, start: start, end: end},
		success: function(object) {
			remove_all_windows();
			show_alert('Готово...');
			view_dates_price_object(action === 'save_date_price_manager' ? id : object);
		},
		error: function(xhr) {
			var message = 'Не удалось сохранить период цен. Попробуйте ещё раз.';
			if ((xhr.status === 422 || xhr.status === 403) && xhr.responseText) {
				message = $('<div>').text(xhr.responseText).html();
			}
			show_warning('.date-price', message, false);
		}
	});
}

function edit_date_price_manager(){
	var id_date = $('.id-date-price').val();
	var str = 'func=edit_date_price_manager&id=' + id_date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_date_price_manager(id){
	submit_price_period('update_date_price_manager', id);
}

function show_dates_copy_prices(){
	var id_date = $('.id-date-price').val();
	var str = 'func=show_dates_copy_prices&date=' + id_date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function copy_date_price(){
	var id_date = $('.id-date-price').val();
	var new_id_date = $('.new-id-date').val();
	var str = 'func=copy_date_price&date=' + id_date + '&new_date=' + new_id_date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(id){
			remove_all_windows();
			view_dates_price_object(id);
		}
	});
}

function view_prices_object(id_date, type){
	if($('.id-date-price').length){
		if(id_date)
			$('.id-date-price').val(id_date);
		var id_date = $('.id-date-price').val();
		var rate_plan_id = $('.price-rate-plan').val();
		var str = 'func=view_prices_object&date=' + id_date + '&type=' + type+'&rate_plan_id='+rate_plan_id;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(html){
				$('.html-price').html(html);
			}
		});
	}
}

function view_calendar_rooms(id){
	var str = 'func=view_calendar_rooms&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
		}
	});
	show_loader_element('.data-object');
}

function show_calendar_room(id){
	var str = 'func=show_calendar_room&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.room-block-'+id+' .calendar-block').html(html);
			activate_calendar(id);
		}
	});
	show_loader_element('.room-block-'+id+' .calendar-block');
}

function activate_calendar(id){
	$('.room-block-'+id+' .calendar-block .tr-range').each(function(){
		$(this).selectable({
			cancel: 'th',
			stop: function(event, ui){
				var id = $(this).attr('name');
				$(this).find('th').removeClass('ui-selected');
				$('.tr-'+id+' .first-td').removeClass('ui-selectee');
				$(this).find('th').find('*').removeClass('ui-selected');
				$(this).find('span').removeClass('ui-selected');
				var clear = 0;
				$(this).find('.ui-selected').each(function(){
					var attr = $(this).attr('name');
					if(attr != 'on-sale' && attr != 'reserv')
						clear = 1;
					else if(attr == 'reserv')
						clear = 2;
				});
				if(clear == 0){
					var tr = $(this);
					var colspan = tr.find('.ui-selected').length;
					var date = tr.find('.ui-selected:first').attr('date');
					if(confirm('Создать новую заявку?')){
						var str = 'func=save_new_reservation&room=' + id + '&date=' + date + '&day=' + colspan;
						$.ajax({
							url: 'mysql.php',
							type: 'POST',
							data: str,
							dataType: 'JSON',
							success: function(data){
								var new_id = data['id'];
								var type = data['type'];
								if(id)
									edit_reservation(new_id);
								else{
									show_alert_popup('Ошибка! Возможно, вы пытаетесь выбрать даты, которые уже заняты.');
									tr.find('.ui-selected').removeClass('ui-selected');
								}
							}
						});
					}else
						tr.find('.ui-selected').removeClass('ui-selected');
				}else if(clear == 1){
					show_alert_popup('Ошибка! Возможно, вы пытаетесь выбрать даты, которые заняты или недоступны.');
					$(this).find('*').removeClass('ui-selected');
				}else
					$(this).find('*').removeClass('ui-selected');
			}
		});
	});
	$('.div-calendar').mousewheel(function(event, delta){
		this.scrollLeft-= (delta * 30);
		event.preventDefault();
	});
	$('.room-block-'+id+' .div-calendar').scroll(function(){
		var width = $('.room-block-'+id+' .div-calendar')[0].scrollWidth;
		var left = $('.room-block-'+id+' .div-calendar').scrollLeft() + $('.room-block-'+id+' .div-calendar').width() + 25;
		if(width <= left)
			append_calendar_room(id);
	});
	var width = $('.room-block-'+id+' .div-calendar')[0].scrollWidth;
	var left = $('.room-block-'+id+' .div-calendar').scrollLeft() + $('.room-block-'+id+' .div-calendar').width() + 25;
	if(width <= left)
		append_calendar_room(id);
	activate_hover_info_select();
}

function append_calendar_room(id){
	var date = $('.room-block-'+id+' .append-td').attr('date');
	if(!date)
		return;
	$('.room-block-'+id+' .append-td').remove();
	var str = 'func=append_calendar_room&id=' + id + '&date=' + date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			$('.room-block-'+id+' .head-calendar').append(data['head']);
			for(var index in data['room']){
				$('.room-block-'+id+' .tr-range.tr-'+index+'.head-tr').append(data['room'][index]['head']);
				$('.room-block-'+id+' .tr-range.tr-'+index+'.add-tr').append(data['room'][index]['add']);
				$('.room-block-'+id+' .tr-'+index+'.append-room-tr').append(data['room'][index]['append-tr']);
			}
			activate_hover_info_select();
		}
	});
}

function paint_reservation(id){
	var str = 'func=paint_reservation&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			$('.tr-'+data['room'] + ' .td-reserv[reserv='+id+']').css('background', data['color']);
		}
	});
}

function edit_reservation(id){
	var str = 'func=edit_reservation&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_reservation(id){
	var id_reck = $('.add-note .id').val();
	var sum = $('.add-note .sum').val();
	var note = $('.add-note .note').val();
	var service_note = $('.add-note .service-note').val();
	var type_place = $('.add-note .type-place').val();
	var str = 'func=update_reservation&id=' + id + '&id_reck=' + id_reck + '&note=' + note + '&sum=' + sum + '&service_note=' + service_note + '&type_place=' + type_place;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(room){
			remove_all_windows();
			show_calendar_room(room);
		}
	});
}

function show_history_reservation(id){
	var str = 'func=show_history_reservation&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function change_date_reservation(id){
	var str = 'func=change_date_reservation&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_date_reservation(id){
	var date = $('.change-date .date').val();
	var day = $('.change-date .day').val();
	if(!date)
		show_warning('.change-date', 'Выберите дату заезда', false);
	else if(!day)
		show_warning('.change-date', 'Выберите количество дней', false);
	else{
		var str = 'func=update_date_reservation&id=' + id + '&date=' + date + '&day=' + day;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(data){
				var room = data['room'];
				if(room){
					remove_all_windows();
					show_calendar_room(room);
				}else
					show_warning('.change-date', 'Ошибка! Возможно, вы пытаетесь выбрать даты, которые уже заняты.');
			}
		});
	}
}

function delete_reservation(id){
	if(confirm('Удалить заявку')){
		var str = 'func=delete_reservation&id=' + id;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(data){
				var room = data['room'];
				var date = data['date'];
				if(room){
					remove_all_windows();
					show_calendar_room(room);
				}
			}
		});
	}
}

function deferred_reservation(id){
	var str = 'func=deferred_reservation&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(){
			edit_reservation(id);
		}
	});
}

function activate_hover_info_select(){
	$(".td-reserv").click(function(){
		var elem = $(this);
		var id = elem.attr('reserv');
		var str = 'func=show_info_window_calendar&id=' + id;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(html){
				show_floating_div(elem, html);
			}
		});
	});
}

function upload_reservation_object(id){
	var str = 'func=upload_reserv_object_on_server&id=' + id;
	$.ajax({
		type: 'POST',
		data: str,
		url: 'mysql.php',
		success: function(html){
			$('#infa_object').html(html);
		}
	});
	show_loader_element('#infa_object');
}

function upload_object_price_on_server(id){
	show_loader_element('.object-infa');
	var str = 'func=upload_price_on_server&id=' + id;
	$.ajax({
		type: 'POST',
		data: str,
		url: 'mysql.php',
		success: function(html){
			//console.log(html); 
			if($('.object-infa-price-table').length) {
				$('.object-infa-price-table').html(html);
			}
			else {
				if($('.menu-upload.active').length)
				$('.object-infa').html(html);
			else if($('.menu-object').length)
				select_object_upload(id);
			else
				check_changes_cabinet_object();
			}
		}
	});
}

function edit_room_manager(id){
	var str = 'func=edit_room_manager&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_room_manager(id){
	var name = $('.name-room').val();
	var main = $('.main-place').val();
	var add = $('.add-place').val();
	var note = $('.note-room').val();
	var food = $('.food-room').val();
	var square = $('.square-room').val();
	var housing = $('#housing-object').val();
	var comfort = select_checkbox('comfort', 'comfort');
	var best_comfort = select_checkbox('comfort', 'best-comfort');
	if(!name)
		show_warning('.edit-room', 'Укажите название номера', false);
	else{
		var str = 'func=update_room_manager&id=' + id + '&name=' + name + '&main=' + main + '&add=' + add + '&note=' + note + '&housing=' + housing + '&comfort=' + comfort + '&best_comfort=' + best_comfort + '&square=' + square + '&food=' + food;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(room){
				remove_all_windows();
				$('.name-room-'+id).html(room);
			}
		});
	}
}

function add_new_room_manager(object){
	var str = 'func=add_new_room_manager&object=' + object;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function save_new_room_manager(object){
	var name = $('.name-room').val();
	if(!name)
		show_warning('.new-room', 'Укажите название номера', false);
	else{
		var str = 'func=save_new_room_manager&object=' + object + '&name=' + name;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(){
				remove_all_windows();
				view_object_rooms(object);
			}
		});
	}
}

function view_object_rooms(id){
	show_loader_element('#infa_object');
	$('.nav-object .btn-success').removeClass('btn-success');
	$('.nav-object .room-object').addClass('btn-success');
	var str = 'func=view_object_rooms&id=' + id;
	$.ajax({
		type: 'POST',
		data: str,
		url: 'mysql.php',
		success: function(html){
			$('#infa_object').html(html);
			$(".rooms").sortable({
				axis: 'y',
				delay: 150,
				handle: '.handle',
				update: function(){
					update_priority_room(id);
				}
			});
		}
	});
}

function update_priority_room(){
	var array = new Array();
	$('.rooms .list-group-item').each(function(){
		var room = $(this).attr('room');
		array.push(room);
	});
	var data = JSON.stringify(array);
	var str = 'func=update_priority_room&data=' + data;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_popup(html);
		}
	});
}






function show_form_search_engine_reservation(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-search-reservation').addClass('active');
	var str = 'func=show_form_search_engine_reservation';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			$('.data-object').html(html);
			jQuery('.date').datepicker({
				defaultDate: 'today',
				changeMonth: false,
				numberOfMonths: 2,
				minDate: 'today'
			});
		}
	});
}

function search_engine_reservation(){
	var date = $('.search-form .date').val();
	var days = $('.search-form .days').val();
	var object = $('.id-object').attr('name');
	if(!date)
		show_warning('.search-form', 'Укажите дату заезда');
	else{
		$('.search-form .btn-search').button('loading');
		var str = 'func=search_engine_reservation&date=' + date + '&days=' + days + '&object=' + object;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(html){
				$('.search-form .btn-search').button('reset');
				$('.search-result').html(html);
			}
		});
	}
}

function show_form_booking_reservation(room){
	var str = 'func=show_form_booking_reservation&room=' + room;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
			$('.booking-arrival .date').html($('.search-form .date').val());
			$('.booking-arrival .day').html($('.search-form .days').val());
		}
	});
}

function booking_reservation(room){
	var date = $('.search-form .date').val();
	var days = $('.search-form .days').val();
	var surname = $('.booking-reservation .surname').val();
	var name = $('.booking-reservation .name').val();
	var otch = $('.booking-reservation .otch').val();
	var email = $('.booking-reservation .email').val();
	var telephone = $('.booking-reservation .telephone').val();
	var address = $('.booking-reservation .address').val();
	var price = $('.booking-reservation .price').val();
	var type = $('.booking-reservation .type').val();
	var number = $('.booking-reservation .number').val();
	if(!surname)
		show_warning('.booking-reservation', 'Укажите фамилию туриста', false);
	else if(!name)
		show_warning('.booking-reservation', 'Укажите имя туриста', false);
	else if(!price)
		show_warning('.booking-reservation', 'Укажите цену', false);
	else if(!number)
		show_warning('.booking-reservation', 'Укажите количество', false);
	else{
		$('.btn-update').button('loading');
		var str = 'func=booking_reservation&room=' + room + '&date=' + date + '&days=' + days + '&surname=' + surname + '&name=' + name + '&otch=' + otch + '&email=' + email + '&telephone=' + telephone + '&address=' + address + '&price=' + price + '&type=' + type + '&number=' + number;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(client){
				if(!client)
					show_warning('.booking-reservation', 'Ошибка сохранения', false);
				else
					select_klient(client);
			}
		});
	}

}

function edit_object_sync_info(id){
	var str = 'func=edit_object_sync_info&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(html){
			show_modal(html);
		}
	});
}

function update_object_sync_info(id){
	var full = $('.edit-object .full-name-object').val();
	var code = $('.edit-object .inn-object').val();
	var inn = $('.edit-object .code-1C').val();
	var nomenclature = $('.edit-object .nomenclature').val();
	var login = $('.edit-object .bank-login').val();
	if(!code || !inn)
		show_warning('.edit-object', 'Укажите правильно поля кода и ИНН', false);
	else{
		var str = 'func=update_object_sync_info&id=' + id + '&full=' + full + '&code=' + code + '&inn=' + inn + '&nomenclature=' + nomenclature + '&login=' + login;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			success: function(){
				view_object(id);
			}
		});
	}
}

function view_all_commission_object(){
	$('.menu-object li').removeClass('active');
	$('.menu-object .li-commission').addClass('active');
	var str = 'func=view_all_commission_object';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			var disabled = ' disabled ';
			if(data['right'] == 1)
				disabled = '';
			var html = '<div class="form-horizontal list-group">';
			for(var index in data['region']){
				var region = data['region'][index];
				html+= '<div class="list-group-item"><div class="form-group form-group-margin"><div class="col-sm-4"><strong class="pointer" onclick="$(\'.region-objects-' +index+ '\').toggle()">' +region['name']+ '</strong></div><div class="col-sm-2">Вознаграждение объектов</div><div class="col-sm-2">Вознаграждение агентству</div><div class="col-sm-4">Примечание</div></div></div><div class="region-objects-' +index+ '" style="display: none">';
				for(var id in region['object']){
					var object = region['object'][id];
					html+= '<div class="list-group-item list-hover-item object-' +id+ '"><div class="form-group form-group-margin"><div class="col-sm-4">' +object['name']+ '</div><div class="col-sm-2"><input type="text" class="form-control reward-value" value="' +object['reward']+ '" onchange="update_commission_object(' +id+ ')" ' +disabled+ ' /></div><div class="col-sm-2"><input type="text" class="form-control regular-value" value="' +object['commis']+ '" onchange="update_commission_object(' +id+ ')" ' +disabled+ ' /></div><div class="col-sm-4"><textarea class="form-control note-reward-value" onchange="update_commission_object(' +id+ ')">'+object['note_reward']+'</textarea></div></div></div>';
				}
				html+= '</div>';
			}
			html+= '</div>';
			$('.data-object').html(html);
		}
	});
	show_loader_element('.data-object');
}

function update_commission_object(object){
	var regular = $('.object-'+object+' .regular-value').val();
	var reward = $('.object-'+object+' .reward-value').val();
	var note_reward = $('.object-'+object+' .note-reward-value').val();
	var str = 'func=update_commission_object&object=' + object + '&regular=' + regular + '&reward=' + reward+'&note_reward='+note_reward;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			$('.object-'+object+' .label-status').html('Сохранено');
			$('.object-'+object+' .regular-value').val(data['regular_com']);
			$('.object-'+object+' .reward-value').val(data['reward']);
			$('.object-'+object+' .note-reward-value').val(data['note_reward']);
		}
	});
}


function reestablish_price_date(){
	var date = $('.id-date-price').val();
	var str = 'func=reestablish_price_date&date=' + date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(object){
			view_dates_price_object(object);
		}
	});
}

function delete_date_price_manager(id){
	var str = 'func=delete_date_price_manager&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		success: function(object){
			remove_all_windows();
			view_dates_price_object(object);
		}
	});
}






function select_objects_quota(){
	var str = 'func=select_objects_quota';
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			var body = '<div class="list-group"><div class="list-group-item list-group-item-info">Всего подключенных объектов: ' +data['info']['all']+ '</div>';
			body+= '<div class="list-group-item list-group-item-info">Объектов с квотой: ' +data['info']['quota']+ '</div></div>';
			var region = '';
			for(var ind in data['object']){
				var object = data['object'][ind];
				if(region == '' || region != object['region']){
					region = object['region'];
					body+= '<div class="list-group-item list-hover-item list-group-item-success" onclick="$(\'.region-quota-' +region+ '\').toggle()">' +data['region'][region]['name'] + '<button class="btn btn-success pull-right"><i class="fa fa-list-ol"></i> ' +data['region'][region]['count']+ '</button><div class="clearfix"></div></div>';
				}
				var index = data['object'][ind]['id'];
				body+= '<div class="list-group-item region-quota-' +region+ '" style="display: none"><div class="row"><div class="col-sm-4">' +object['name']+ '<address><i class="fa fa-map-marker"></i> ' +object['address']+ '</address></div><div class="col-sm-2"><button class="btn btn-link" onclick="view_object(' +index+ ')"><i class="fa fa-angle-double-right"></i> Описание</button></div><div class="col-sm-2">';
				if(object['contract'] != ''){
					var contract = 'Договор санатория';
					if(object['contract'] == 'sanata')
						contract = 'Договор Саната';
					body+= '<i class="fa fa-file-text-o text-success fa-2x" data-toggle="tooltip" title="' +contract+ '"></i> ';
				}else
					body+= '<i class="fa fa-file-text-o text-danger fa-2x" data-toggle="tooltip" title="Договор не указан"></i> ';

				//if(object['id'] == 57) alert(object['check-places']);

				if(object['check-places'] == 1)
					body+= '<i class="fa fa-text-width fa-2x" data-toggle="tooltip" title="Выгрузка через Travelline"></i>';
				else if(object['check-places'] == 2)
					body+= '<i class="fa fa-check-square fa-2x" data-toggle="tooltip" title="Выгрузка через наш канал"></i>';
				else if(object['check-places'] == 3)
          body+= '<i class="fa fa-product-hunt fa-2x" data-toggle="tooltip" title="Выгрузка через Profkurort"></i>';

				if(object['have-places'] == 1)
					body+= ' <i class="fa fa-calendar-check-o fa-2x text-success" data-toggle="tooltip" title="Доступные места для бронирования"></i>';
				body+= '</div><div class="col-sm-4 text-right">';
				if(object['have-places'] == 1)
					body+= '<button class="btn btn-success" onclick="show_object_qouta_params(' +index+ ')"><i class="fa fa-calendar-check-o"></i> Смотреть квоту мест</button>';
				else
					body+= '<div class="alert alert-danger pull-right"><i class="fa fa-calendar-times-o"></i> Квоты нет</div>';
				body+= '</div></div></div>';
			}
			if(body == '')
				body = '<div class="list-group-item list-group-item-info">Объектов не найдено</div>';
			var html = '<div class="list-group">' +body+ '</div>';
			$('.object-qouta-reserv').html(html);
			$('[data-toggle="tooltip"]').tooltip({ html: true, container: 'body', placement: 'bottom' });
		}
	});
	show_loader_element('.object-qouta-reserv');
}

function show_quota_object_card(object){
	var html = '<div class="modal fade"><div class="modal-dialog modal-giant"><div class="modal-content"><div class="modal-header"><button type="button" class="close" data-dismiss="modal" aria-label="Close"><i class="fa fa-times"></i></button><button class="close hide-button-modal" type="button" name="Квота санатория" type="quota-bid"><i class="fa fa-window-minimize"></i></button><h4 class="modal-title">Бронирование из квоты мест</h4></div><div class="modal-body form-horizontal"><div class="data-object"></div></div></div></div></div>';
	show_modal(html);
	show_object_qouta_params(object);
}

function show_object_qouta_params(object){
	var date = new Date();
	var current_month = parseInt(date.getMonth()) + 1;
	var current_year = parseInt(date.getFullYear());
	var date_select = '';
	for(var id = current_month; id <= 12; id++){
		var date_value = id + '-' + current_year;
		var text = month[parseInt(id)] + ' ' + current_year;
		date_select+= '<option value="' +date_value+ '">' +text+ '</option>';
	}
	current_year++;
	for(var id = 1; id <= current_month; id++){
		var date_value = id + '-' + current_year;
		var text = month[parseInt(id)] + ' ' + current_year;
		date_select+= '<option value="' +date_value+ '">' +text+ '</option>';
	}
	var html = '<div class="form-horizontal"><div class="form-group"><div class="col-sm-2"><button class="btn btn-sm btn-default btn-block btn-prev-availability-calendar" disabled="disabled"><i class="fa fa-angle-double-left"></i></button></div><div class="col-sm-4"><select class="form-control date-select-quota">' +date_select+ '</select></div><div class="col-sm-2"><button class="btn btn-sm btn-default btn-block btn-next-availability-calendar"><i class="fa fa-angle-double-right"></i></button></div><div class="col-sm-4"><button class="btn btn-sm btn-success btn-block btn-show-availability-calendar" onclick="view_quota_object(' +object+ ')"><i class="fa fa-calendar-check-o"></i> Показать доступные номера</button></div></div></div><div class="quota-object"></div>';
	if($('.modal .data-object').length)
		$('.modal .data-object').html(html);
	else
		$('.data-object').html(html);

	$('.btn-prev-availability-calendar').click(function(){
		if($('.date-select-quota option:selected').prev().length){
			var value = $('.date-select-quota option:selected').prev().val();
			$('.date-select-quota').val(value);
		}else
			$(this).attr('disabled', 'disabled');
		view_quota_object(object);
	});

	$('.btn-next-availability-calendar').click(function(){
		if($('.date-select-quota option:selected').next().length){
			var value = $('.date-select-quota option:selected').next().val();
			$('.date-select-quota').val(value);
		}else
			$(this).attr('disabled', 'disabled');
		view_quota_object(object);
	});

	view_quota_object(object);
}

function view_quota_object(object){
	show_loader_element('.quota-object');
	var date = $('.date-select-quota').val();
	var str = 'func=view_quota_object&object=' + object + '&date=' + date;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			var body = '',
			label_type_quota = '';

			switch(+data['type']) {
				case 2:
					label_type_quota = 'Квота из системы САНАТА';
				break;
				case 3:
					label_type_quota = 'Квота из системы ПРОФКУРОРТ';
				break;
				default:
					label_type_quota= 'Квота из Travelline';
			}

			console.log(data);
      		var object_name = data['object-name'];
      		var check_bid = $('.quota-object-bid').length;

	        for(var room in data['room']){
	        	var max_quota = data['room'][room]['max-quota'];
	          	var quota = data['room'][room]['quota'];
	          	var table = '';
	          	for(tr = 1; tr <= max_quota; tr++) {

	            	table+= '<tr class="tr-range" room="' +room+ '">';
	            	for(var month in data['room'][room]['quota']) {
						console.log('month');
	            		console.log(month);

						if(month.length === 1) {
							continue;
						}

	            		var month_quota = data['room'][room]['quota'][month];
	            		console.log('month_quota');
	            		console.log(month_quota);
	              		for(var day in month_quota) {
	              			var class_td = ' no-accessible-place ';
	                		var prices = '';
	                		var name_prices = '';
	                		if(quota[month][day]['quota'] >= tr) {
	                  			class_td = ' accessible-place ';
	                  			prices = quota[month][day]['price'];
	            			}
		                	var price_label = '';
		                	var price_label_array = new Object();
	                		for(var ratePlanId in prices) {
			                  	if(ratePlanId in data['ratePlan']) {

	                    			if(price_label != '') price_label+= '<hr />';

	                    			price_label+= '<div>' +data['ratePlan'][ratePlanId]['name']+ '</div>';
	                    			price_label_array[ratePlanId] = new Object();
	                				for(var index in prices[ratePlanId]['price']) {

	                					if(prices[ratePlanId]['name'] !== undefined) name_prices = prices[ratePlanId]['name'];

					                    var price_ratePlan = prices[ratePlanId]['price'][index];

	                      				if(price_ratePlan > 0) {

	                      					var priceTypesAr = [
	                      						null,
												'за чел/сутки',
												'за дом/сутки',
												'за номер/сутки',
												'за заезд'
											];

					                        var label = '';
					                        var type_place = 1;
					                        var type_range = 1;
					                        var label_place = 'за чел/сутки';


											if(data['is_profkurort']) {
	                          					if(index == 0) {
						                            label = 'размещение';
						                            type_range = 3;
						                            label_place = 'за номер';
	                          					} else if(index == 1) {
						                            label = 'Место';
						                            type_place = 2;
	                          					} else if(index == 2) {
	                            					label = 'Доп. место';
	                            					type_place = 2;
	                      						} else if(index == 3) {
	                            					label = 'Детское место';
	                            					type_place = 2;
	                          					} else if(index == 4) {
						                            label = 'Доп. детское место';
						                            type_place = 2;
	                          					}
	                    					} else {
												if(name_prices != '' && name_prices[index] !== undefined) {
													label = name_prices[index]['n'];
													type_place = name_prices[index]['t'];
													type_range = name_prices[index]['p'];
													if(type_range == 2 || type_range == 3) {
														label_place = 'за номер';
														if('default_price_type' in data) {
															var default_price_type = parseInt(data['default_price_type']);
															if (priceTypesAr.length > default_price_type && default_price_type !== 0) {
																type_range = default_price_type;
																label_place = priceTypesAr[default_price_type];
															}
														}
													}
												} else if(index != 'add') {
													label = index + '-местное размещение';
													type_range = 3;
													label_place = 'за номер';

													if('default_price_type' in data) {
														var default_price_type = parseInt(data['default_price_type']);
														if(priceTypesAr.length > default_price_type && default_price_type !== 0) {
															type_range = default_price_type;
															label_place = priceTypesAr[default_price_type];
														}
													}

													} else if(index == 'add') {
							                            label = 'Доп.место';
							                            type_place = 2;
						                          	}
	                        				}

					                        price_label+= '<div>' + label + ' ' + price_ratePlan + ' ' + label_place + '</div>';
					                        var price_place = new Object();
					                        price_place['v'] = price_ratePlan;
					                        price_place['n'] = label;
					                        price_place['t'] = type_place;
					                        price_place['p'] = type_range;
					                        price_label_array[ratePlanId][index] = price_place;
	                      				}
	                    			}
								}
	                		}
	                		var date = quota[month][day]['date'];
	                		var price_label_json = JSON.stringify(price_label_array);
	                		table+= '<td class="' +class_td+ '" title="' +price_label+ '" price=\'' +price_label_json+ '\' date="' +date+ '" data-toggle="tooltip">' +day+ '</td>';
	                		console.log('day='+day);
	              		}
	        		}
	          	}
	          	if(table != ''){
		            body+= '<div class="list-group-item room-calendar" room="' +room+ '" main="' +data['room'][room]['main']+ '" add="' +data['room'][room]['add']+ '"><h4 class="list-group-item-heading"><i class="fa fa-codepen"></i> <span class="room-name" style="font-size: 18px; font-weight: bold;">' + data['room'][room]['name'] + ' ('+room+')</span></h4><div class="quota-room-container quota-room-container-' +room+ '"><table class="table table-bordered table-condensed">' + table + '</table></div>';
	            	//body+= '<div class="text-right" style="margin-top: 10px"><button class="btn btn-success btn-show-booking-form" disabled="disabled" onclick="show_booking_quota_form(' +room+ ')"><i class="fa fa-shopping-cart"></i> Забронировать</button> <button class="btn btn-default" onclick="$(\'.ui-selected\').removeClass(\'ui-selected\'); $(\'.btn-show-booking-form\').attr(\'disabled\', \'disabled\');"><i class="fa fa-paint-brush"></i> Очистить</button></div>';
	            	body+= '</div>';
	          	}
	        }

	        var add_booking_select = '';
	        if(check_bid == 0) {
	          	for(var bid in data['bid']){
		            var bid_info = data['bid'][bid];
	            	add_booking_select+= '<option value="' +bid+ '">Заявка №' +bid+ ' заезд ' +bid_info['date']+ '</option>';
	          	}
	        } else {
	          	var bid = $('.quota-object-bid').attr('bid');
	          	add_booking_select = '<option value="' +bid+ '">Заявка №' +bid+ '</option>';
	        }

	        if(body == '') body = '<div class="list-group-item list-group-item-info">Квоты номеров не найдено</div>';
	        var html = '<h3 class="text-danger">' +object_name+ ' [' +label_type_quota+ ']</h3><div class="list-group id-object" object="' +object+ '">' +body+ '</div>';

	        var new_booking = '';

	        var addTuristButton = '';
	        var profkurortRequired = '';

	        if(!data['is_profkurort']) {
	        	addTuristButton = '<button class="btn btn-primary" onclick="add_turist_booking_quota_form()">Добавить туриста</button> ';
			} else {
	          	profkurortRequired = ' form-control-required';
			}

        	if(check_bid == 0)
		        new_booking = '<div class="list-group new-booking-type-form booking-type-form" data-is-profkurort="'+data['is_profkurort']+'"><div class="list-group-item turist-info turist-info-head" head="1"><div class="form-group"><div class="col-sm-4"><input type="text" class="form-control surname-turist form-control-required" placeholder="Фамилия" /></div><div class="col-sm-4"><input type="text" class="form-control name-turist form-control-required" placeholder="Имя" /></div><div class="col-sm-4"><input type="text" class="form-control otch-turist'+profkurortRequired+'" placeholder="Отчество" /></div></div><div class="form-group"><div class="col-sm-4"><select class="form-control sex-turist'+profkurortRequired+'">' +
									'<option value="-1" selected="">Укажите пол</option>' +
									'<option value="0">Мужской</option>' +
									'<option value="1">Женский</option>' +
	          				    '</select></div>' +
								'<div class="col-sm-4">' +
									'<select class="form-control agecode-turist'+profkurortRequired+'">' +
										'<option value="0">Взрослый или ребенок?</option>' +
	              						'<option value="1">Взрослый</option>' +
	              						'<option value="2">Ребенок</option>' +
									'</select>'+
								'</div>'+
								'<div class="col-sm-4"><input type="text" class="form-control email-turist" placeholder="Email" /></div></div><div class="form-group form-group-margin"><div class="col-sm-4"><input type="text" class="form-control telephone-turist" placeholder="Телефон" /></div></div></div><div class="list-group-item text-right">'+addTuristButton+'<button class="btn btn-success btn-booking-room" onclick="booking_quota_room()"><i class="fa fa-cart-plus"></i> Забронировать</button> <button class="btn btn-default" onclick="$(\'.room-calendar\').show(); $(\'.booking-form\').addClass(\'hidden\');"><i class="fa fa-times"></i> Отмена</button></div></div>';

	        var add_booking = '<div class="list-group add-booking-type-form booking-type-form hidden"><div class="list-group-item"><div class="form-group form-group-margin"><div class="col-sm-4">Выбрать заявку</div><div class="col-sm-8"><select class="form-control select-bid-booking">' +add_booking_select+ '</select></div></div></div><div class="list-group-item text-right"><button class="btn btn-success btn-booking-room" onclick="booking_quota_room_add_bid()"><i class="fa fa-cart-plus"></i> Забронировать</button> <button class="btn btn-default" onclick="$(\'.room-calendar\').show(); $(\'.booking-form\').addClass(\'hidden\');"><i class="fa fa-times"></i> Отмена</button></div></div>';

	        html+= '<div class="form-horizontal booking-form hidden"><ul class="nav nav-tabs nav-booking-type">';
	        if(check_bid == 0)
	          	html+= '<li class="active new-booking-quota" onclick="change_type_booking_quota_form(\'new\')"><a>Создать новую заявку</a></li>';

	        html+= '<li class="add-booking-quota" onclick="change_type_booking_quota_form(\'add\')"><a>Добавить к созданной заявке</a></li></ul>';

	        html+= '<div class="list-group rooms-info" style="margin: 10px 0"></div>' + new_booking + add_booking;

	        $('.quota-object').html(html).attr('ratePlan', JSON.stringify(data['ratePlan']));

	        $('[data-toggle="tooltip"]').tooltip({ html: true, container: '.data-object', placement: 'top', template: '<div class="tooltip" role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner" style="max-width: 400px"></div></div>' });

			$('.tr-range').each(function(){
				var room = $(this).attr('room');
				$(this).selectable({
					start: function(){
						$('.quota-room-container-'+room+' td').removeClass('ui-selected');
					},
					stop: function(event, ui){
						if ($('.tr-range .ui-selected.no-accessible-place').length){
							$('.ui-selected').removeClass('ui-selected');
							$('.btn-show-booking-form').attr('disabled', 'disabled');
						} else
							$('.btn-show-booking-form').removeAttr('disabled');
					}
				});
			});

        	if($('.date-select-quota option:selected').prev().length) $('.btn-prev-availability-calendar').removeAttr('disabled');
        	if($('.date-select-quota option:selected').next().length) $('.btn-next-availability-calendar').removeAttr('disabled');
			
			
		}
	});
}

function add_turist_booking_quota_form(){
	var html = '<div class="list-group-item"><div class="form-group form-group-margin turist-info"><div class="col-sm-4"><input type="text" class="form-control surname-turist" placeholder="Фамилия" /></div><div class="col-sm-4"><input type="text" class="form-control name-turist" placeholder="Имя" /></div><div class="col-sm-4"><input type="text" class="form-control otch-turist" placeholder="Отчество" /></div></div></div>';
	$('.turist-info-head').after(html);
}

function change_type_booking_quota_form(type){
	$('.nav-booking-type li').removeClass('active');
	$('.nav-booking-type li.'+type+'-booking-quota').addClass('active');
	$('.booking-type-form').addClass('hidden');
	$('.'+type+'-booking-type-form').removeClass('hidden');
}

function show_booking_quota_form(room){
	var html = '';
	var ratePlans = JSON.parse($('.quota-object').attr('ratePlan'));
	var name = $('.quota-room-container-'+room).parent().find('.room-name').html();
	$('.quota-room-container-'+room+' .tr-range').each(function(){
		if($(this).find('.ui-selected').length){
			var date = $(this).find('.ui-selected:first').attr('date');
			var price = $(this).find('.ui-selected:first').attr('price');
			var days = $(this).find('.ui-selected').length;
			console.log(date);
			console.log(price);
			console.log(days);
			var value_price = { main: 0, add: 0 };
			var prices_array = JSON.parse(price);
			var price_label_all = '';
			var select_label = '';
			for(var ratePlan in prices_array){
				var name_rate_plan = ratePlans[ratePlan]['name'];
				var price_label_main = '';
				var price_label_add = '';
				select_label+= '<option value="' +ratePlan+ '">' +name_rate_plan+ '</option>';
				for(var index in prices_array[ratePlan]){
					var type_range_label = 'за чел/сутки';
					var prices_data = prices_array[ratePlan][index];
					var type_range = prices_data['p'];
					if(type_range == 3)
						type_range_label = 'за номер/сутки';
					if(prices_data['t'] == 1)
						price_label_main+= '<div class="booking-place booking-place-main"><label><input type="radio" name="main-place-booking" data-price-index="'+index+'"/> <span class="text-danger value-price">' + prices_data['v'] + '</span> <span class="name-price">' + prices_data['n'] + '</span> <span class="type-place" type="' +type_range+ '">' +type_range_label+ '</span></label></div>';
					else
						price_label_add+= '<div class="booking-place booking-place-add"><label><input type="radio" name="add-place-booking" data-price-index="'+index+'"/> <span class="text-danger value-price">' + prices_data['v'] + '</span> <span class="name-price">' + prices_data['n'] + '</span> <span class="type-place" type="' +type_range+ '">' +type_range_label+ '</span></label></div>';
				}
				var class_price = '';
				if(price_label_all != '')
					class_price = 'hidden';
				price_label_all+= '<div class="booking-quota-prices booking-quota-prices-' +ratePlan+ ' ' +class_price+ '">' + price_label_main + ' <hr /> ' + price_label_add + '</div>';
			}
			var label = name + '. Заезд ' + date + ' на ' + days + ' дней';
			html+= '<div class="list-group-item"><div class="form-group form-group-margin room-info" arrival="' +date+ '" days="' +days+ '" room="' +room+ '"><div class="col-sm-4 h4">' +label+ '</div><div class="col-sm-8"><p><select class="form-control check-rate-plan-booking">' +select_label+ '</select></p>' +price_label_all+ '</div></div></div>';
			$('.rooms-info').html(html);
			$('.booking-quota-prices label:first').trigger('click');
		}
	});
	if($('.new-booking-quota').length)
		change_type_booking_quota_form('new');
	else
		change_type_booking_quota_form('add');
	$('.check-rate-plan-booking').change(function(){
		var ratePlan = $(this).val();
		$('.booking-quota-prices').addClass('hidden');
		$('.booking-quota-prices-'+ratePlan).removeClass('hidden').find('label:first').trigger('click');
	});
	$('.room-calendar').hide();
	$('.booking-form').removeClass('hidden');
}

function booking_quota_room(){
	var check = 0;
	var data = new Object();
	var room = new Array();
	var turist = new Array();
	var id_room = $('.room-info').attr('room');
	var arrival = $('.room-info').attr('arrival');
	var days = $('.room-info').attr('days');
	var ratePlan = $('.check-rate-plan-booking').val();

	$('.booking-quota-prices-' +ratePlan+ ' .booking-place').each(function(){
		if($(this).find('input').prop('checked')){
			var array = new Object();
			array['room'] = id_room;
			array['arrival'] = arrival;
			array['days'] = days;
			array['note'] = $(this).find('.name-price').html();
			array['number'] = 1;
			array['price'] = $(this).find('span.value-price').html();
			array['price-index'] = $(this).find('span.value-price').closest('label').find('input').attr('data-price-index');
			array['type'] = $(this).find('span.type-place').attr('type');
			array['ratePlan'] = 0;
			if($(this).hasClass('booking-place-main'))
				array['ratePlan'] = ratePlan;
			room.push(array);
		}
	});
	$('.turist-info').each(function(){
		var array = new Object();
		array['head'] = 0;
		array['name'] = $(this).find('.name-turist').val();
		array['surname'] = $(this).find('.surname-turist').val();
		array['otch'] = $(this).find('.otch-turist').val();
		array['email'] = '';
		array['telephone'] = '';
		array['sex'] = parseInt($(this).find('.sex-turist').val());
		array['agecode'] = parseInt($(this).find('.agecode-turist').val());
		if($(this).attr('head') == 1){
			array['head'] = 1;
			array['email'] = $(this).find('.email-turist').val();
			array['telephone'] = $(this).find('.telephone-turist').val();;
		}
		if(array['name'] && array['surname'])
			turist.push(array);
		if(array['name'] && array['surname'] && (array['otch'] || !$(this).find('.otch-turist').hasClass('form-control-required')) && array['head'] == 1 && (array['sex'] !== -1 || !$(this).find('.sex-turist').hasClass('form-control-required')) && (array['agecode'] > 0 || !$(this).find('.agecode-turist').hasClass('form-control-required')))
			check = 1;
	});
	if(check == 1 && room.length > 0){
		data['object'] = $('.id-object').attr('object');
		data['room'] = room;
		data['turist'] = turist;
		data = JSON.stringify(data);
		var str = 'func=booking_quota_room&data=' + data;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(client){
				select_klient(client);
			}
		});
	}else
		alert('Укажите данные туриста');
}

function booking_quota_room_add_bid(){
	if($('.select-bid-booking').length)
		var bid = $('.select-bid-booking').val();
	else
		var bid = $('.quota-object-bid').attr('bid');
	var room = new Array();

	var id_room = $('.room-info').attr('room');
	var arrival = $('.room-info').attr('arrival');
	var days = $('.room-info').attr('days');
	var ratePlan = $('.check-rate-plan-booking').val();

	$('.booking-quota-prices-' +ratePlan+ ' .booking-place').each(function(){
		if($(this).find('input').prop('checked')){
			var array = new Object();
			array['room'] = id_room;
			array['arrival'] = arrival;
			array['days'] = days;
			array['note'] = $(this).find('.name-price').html();
			array['number'] = 1;
			array['price'] = $(this).find('span.value-price').html();
			array['type'] = $(this).find('span.type-place').attr('type');
			array['ratePlan'] = 0;
			if($(this).hasClass('booking-place-main'))
				array['ratePlan'] = ratePlan;
			room.push(array);
		}
	});
	if(bid && room.length > 0){
		data = JSON.stringify(room);
		var str = 'func=booking_quota_room_add_bid&room=' + data + '&bid=' + bid;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(client){
				remove_all_windows();
				if($('.quota-object-bid').length)
					view_schet($('.quota-object-bid').attr('bid'));
				else
					select_klient(client);
			}
		});
	}else
		alert('Укажите заявку');
}

function add_new_contract_object(object){
	var html = '<div class="modal fade"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><button type="button" class="close" data-dismiss="modal" aria-label="Close"><i class="fa fa-times"></i></button><h4 class="modal-title">Добавить новый договор</h4></div><div class="modal-body form-horizontal new-object-contract"><div class="form-group"><label class="col-sm-4 control-label">Форма договора</label><div class="col-sm-8"><select class="form-control type-contract"><option value="object">Договор санатория</option><option value="sanata">Договор Саната</option></select></div></div><div class="form-group"><label class="col-sm-4 control-label">Действует до</label><div class="col-sm-8"><input type="text" class="form-control datepicker" id="date-contract" /></div></div><div class="form-group form-group-margin"><label class="col-sm-4 control-label">Номер договора</label><div class="col-sm-8"><input type="text" class="form-control number-contract" /></div></div></div><div class="modal-footer"><button class="btn btn-success btn-sm" onclick="save_new_contract_object(' +object+ ')"><i class="fa fa-check-circle"></i> Сохранить</button></div></div></div></div>';
	show_modal(html);
	show_datepicker();
}

function save_new_contract_object(object){
	var type = $('.new-object-contract .type-contract').val();
	var date = $('.new-object-contract #date-contract').attr('date');
	var number = $('.new-object-contract .number-contract').val();
	if(!date)
		show_warning('.new-object-contract', 'Укажите дату', false);
	else{
		remove_all_windows();
		var str = 'func=save_new_contract_object&object=' + object + '&type=' + type + '&date=' + date + '&number=' + number;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(data){
				var html = '<div class="contract-object-' +data['id']+ '">' +data['html']+ '</div>';
				$('.contracts-object').append(html);
			}
		});
	}
}

function edit_contract_object(id){
	var str = 'func=edit_contract_object&id=' + id;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(data){
			var select = new Array();
			select[1] = 'SELECTED';
			select[2] = '';
			if(data['type'] == 'sanata'){
				select[1] = '';
				select[2] = 'SELECTED';
			}
			var html = '<div class="modal fade"><div class="modal-dialog"><div class="modal-content"><div class="modal-header"><button type="button" class="close" data-dismiss="modal" aria-label="Close"><i class="fa fa-times"></i></button><h4 class="modal-title">Изменить договор</h4></div><div class="modal-body form-horizontal edit-contract"><div class="form-group"><label class="col-sm-4 control-label">Форма договора</label><div class="col-sm-8"><select class="form-control type-contract"><option value="object" ' +select[1]+ '>Договор санатория</option><option value="sanata" ' +select[2]+ '>Договор Саната</option></select></div></div><div class="form-group"><label class="col-sm-4 control-label">Действует до</label><div class="col-sm-8"><input type="text" class="form-control datepicker" id="date-contract" value="' +data['date']+ '" date="' +data['date']+ '" /></div></div><div class="form-group form-group-margin"><label class="col-sm-4 control-label">Номер договора</label><div class="col-sm-8"><input type="text" class="form-control number-contract" value="' +data['number']+ '" /></div></div></div><div class="modal-footer"><button class="btn btn-success btn-sm" onclick="update_contract_object(' +id+ ')"><i class="fa fa-check-circle"></i> Сохранить</button></div></div></div></div>';
			show_modal(html);
		}
	});
}

function update_contract_object(id){
	var type = $('.edit-contract .type-contract').val();
	var date = $('.edit-contract #date-contract').attr('date');
	var number = $('.edit-contract .number-contract').val();
	if(!date)
		show_warning('.edit-contract', 'Укажите дату', false);
	else{
		remove_all_windows();
		var str = 'func=update_contract_object&id=' + id + '&type=' + type + '&date=' + date + '&number=' + number;
		$.ajax({
			url: 'mysql.php',
			type: 'POST',
			data: str,
			dataType: 'JSON',
			success: function(html){
				$('.contract-object-'+id).html(html);
			}
		});
	}
}

function update_status_contract_object(id, status){
	var str = 'func=update_status_contract_object&id=' + id + '&status=' + status;
	$.ajax({
		url: 'mysql.php',
		type: 'POST',
		data: str,
		dataType: 'JSON',
		success: function(html){
			$('.contract-object-'+id).html(html);
		}
	});
}

$(document).on('change','.edit-object #direction-object',function (e) {
	var $obj = $(this);
	var direction = parseInt($obj.val());
	var $form = $obj.closest('.edit-object');
	var $object_region = $form.find('#object_region');
	var $object_regionFormG = $object_region.closest('.form-group');
	var object_region = parseInt($object_region.val());

	var $object_region_direction = $form.find('#object_region_direction');
	var $object_region_directionFormG = $object_region_direction.closest('.form-group');
	var object_region_direction = parseInt($object_region_direction.val());
	$object_region_directionFormG.addClass('hidden');
	$object_region_direction.val(0);
	$object_region_direction.find('*[value!="0"]').remove();

	$object_region.val(0);
	if(direction === 0) {
		$object_regionFormG.addClass('hidden');
		object_region = 0;
		$object_region.find('*[value!="0"]').remove();
	}
	else {
		$.ajax({
			type: 'GET',
			data: {
				func: 'get_regions_options',
				direction_id: direction
			},
			dataType: 'html',
			url: 'mysql.php',
			success: function (data) {
				$object_region.html(data);
				$object_regionFormG.removeClass('hidden');
			}
		});
	}
});

$(document).on('change','.edit-object #object_region',function (e) {
	var $obj = $(this);
	var region = parseInt($obj.val());
	var $form = $obj.closest('.edit-object');
	var $object_region_direction = $form.find('#region_direction_id');
	var $object_region_directionFormG = $object_region_direction.closest('.form-group');
	var object_region_direction = parseInt($object_region_direction.val());
	$object_region_direction.val(0);
	$object_region_direction.find('*[value!="0"]').remove();
	$object_region_directionFormG.addClass('hidden');
	if(region > 0) {
		$.ajax({
			type: 'GET',
			data: {
				func: 'get_regions_directions_options',
				region_id: region
			},
			dataType: 'html',
			url: 'mysql.php',
			success: function (data) {
				$object_region_direction.html(data);
				if($object_region_direction.find('option').length > 1)
					$object_region_directionFormG.removeClass('hidden');
			}
		});
	}
});


function openComfortBookingCalendar(hotelId, csrf, showError) {
    if (!csrf || !hotelId) {
        showError('Обновите данные объекта и повторите переход.');
        return;
    }
    var target = 'cb_calendar_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    var popup = window.open('about:blank', target);
    if (!popup) {
        showError('Разрешите открытие новой вкладки для СРМ.');
        return;
    }
    popup.opener = null;
    var entryUrl = 'https://xn----7sba6aaba8akdsdekah.xn--p1ai/api/comfort_booking_calendar';
    $.ajax({url:'comfort_booking.php', type:'POST', dataType:'json', timeout:15000,
        data:{action:'calendar-ticket', id:hotelId, csrf:csrf}
    }).done(function(result) {
        if (popup.closed) return;
        var data = result.data;
        if (!result.success || !data || data.entryUrl !== entryUrl || String(data.object) !== String(hotelId) || !data.ticket) {
            popup.close();
            showError('Не удалось открыть шахматку. Повторите переход из СРМ.');
            return;
        }
        var transfer = $('<form method="POST">').attr({action:entryUrl, target:target}).hide().appendTo(document.body);
        $.each({mode:'entry', object:data.object, ticket:data.ticket}, function(key, value) {
            $('<input type="hidden">').attr('name', key).val(value).appendTo(transfer);
        });
        try { transfer[0].submit(); } finally { transfer.remove(); }
    }).fail(function(response) {
        popup.close();
        showError((response.responseJSON || {}).error || 'Не удалось открыть шахматку. Повторите переход из СРМ.');
    });
}

function comfort_booking_panel(){
    select_menu('comfort_booking_menu');
    var root=$('<div class="comfort-booking-panel">').appendTo($('#body').empty());
    $('<h3>').text('Comfort Booking').appendTo(root);
    var form=$('<form class="form-inline" style="margin-bottom:15px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">').appendTo(root);
    var search=$('<input type="search" class="form-control" style="width:32%;min-width:260px" placeholder="Название, ID сайта или Comfort Booking" aria-label="Поиск объектов Comfort Booking">').appendTo(form);
    var status=$('<select class="form-control" aria-label="Статус" style="margin-left:8px">').appendTo(form);
    var labels={pending:'Ожидает модерации',approved:'Прошел модерацию',disabled:'Отключен'};
    $('<option value="">').text('Все статусы').appendTo(status);
    $.each(labels,function(key,text){$('<option>').val(key).text(text).appendTo(status);});
    var typeFilter=$('<select class="form-control" aria-label="Тип объекта" style="width:auto;max-width:220px">').prop('disabled',true).appendTo(form);
    $('<option value="0">').text('Все типы объектов').appendTo(typeFilter);
    var selectedDirections=[],appliedDirections=[];
    var directionFilter=$('<details class="cb-direction-filter" style="position:relative">').appendTo(form);
    var directionTitle=$('<summary class="btn btn-default" aria-label="Направления">').text('Все направления ▾').appendTo(directionFilter);
    var directionMenu=$('<div style="position:absolute;z-index:1000;top:100%;left:0;background:#fff;border:1px solid #ccc;border-radius:4px;padding:10px;width:360px;max-width:80vw;box-shadow:0 6px 12px rgba(0,0,0,.15)">').appendTo(directionFilter);
    var directionSearch=$('<input type="search" class="form-control input-sm" placeholder="Найти направление" aria-label="Поиск направления" style="width:100%;margin-bottom:6px">').appendTo(directionMenu);
    var clearDirections=$('<button type="button" class="btn btn-link">').text('Все направления').prop('disabled',true).appendTo(directionMenu);
    var directionChoices=$('<div class="cb-direction-choices" style="max-height:320px;overflow:auto" role="group" aria-label="Выберите направления">').appendTo(directionMenu);
    var directionEmpty=$('<p class="text-muted" role="status" style="margin:8px 0 0">').text('Направления не найдены').hide().appendTo(directionMenu);
    function filterDirections(){
        var query=$.trim(directionSearch.val()).toLowerCase().replace(/ё/g,'е'),count=0;
        directionChoices.children('label').each(function(){
            var match=$(this).text().toLowerCase().replace(/ё/g,'е').indexOf(query)!==-1;
            $(this).toggle(match);if(match)count++;
        });
        directionEmpty.toggle(count===0);
    }
    directionSearch.on('input search',function(){filterDirections();directionChoices.scrollTop(0);}).on('keydown',function(e){if(e.key==='Enter'||e.which===13)e.preventDefault();});
    function directionCaption(){directionTitle.text(selectedDirections.length?'Направления: '+selectedDirections.length+' ▾':'Все направления ▾');}
    function renderDirections(items){
        var scroll=directionChoices.scrollTop();directionChoices.empty();clearDirections.prop('disabled',busy);
        items.forEach(function(item){
            var id=String(item.id),label=$('<label style="display:block;font-weight:normal;cursor:pointer;margin:0;padding:5px">').css('padding-left',5+item.depth*14).attr('title',item.path).appendTo(directionChoices);
            $('<input type="checkbox" style="margin-right:6px">').val(id).prop('checked',selectedDirections.indexOf(id)!==-1).prop('disabled',busy).appendTo(label).on('change',function(){
                selectedDirections=selectedDirections.filter(function(value){return value!==id;});
                if(this.checked)selectedDirections.push(id);
                directionCaption();
            });
            label.append(document.createTextNode(item.name));
        });
        filterDirections();directionChoices.scrollTop(scroll);directionCaption();
    }
    clearDirections.on('click',function(){if(busy)return;selectedDirections=[];directionChoices.find('input').prop('checked',false);directionCaption();});
    $('<button type="submit" class="btn btn-primary" style="margin-left:8px">').text('Найти').appendTo(form);
    var reset=$('<button type="button" class="btn btn-default">').text('Сброс').appendTo(form);
    var size=$('<select class="form-control" aria-label="Объектов на странице" style="width:auto;margin-left:auto">');
    [20,50,100,200].forEach(function(n){$('<option>').val(n).text(n+' на странице').appendTo(size);});
    var refresh=$('<button type="button" class="btn btn-default" style="margin-left:auto">').text('Обновить').appendTo(form);
    var loading=$('<div class="text-muted" role="status" style="margin-bottom:15px">')
        .append('<i class="fa fa-spinner fa-spin" aria-hidden="true"></i> Загрузка объектов с сайта…').hide().appendTo(root);
    var info=$('<p class="text-muted">').appendTo(root),message=$('<div role="alert">').appendTo(root);
    var wrap=$('<div class="table-responsive">').appendTo(root),table=$('<table class="table table-striped table-bordered">').appendTo(wrap);
    var head=$('<tr>').appendTo($('<thead>').appendTo(table));
    var selectAll=$('<input type="checkbox" aria-label="Выбрать все доступные объекты на странице">').appendTo($('<th>').appendTo(head));
    ['ID внутр / внешн.','Статус','Направление','Объект','Действия'].forEach(function(t){$('<th>').text(t).appendTo(head);});
    var body=$('<tbody>').appendTo(table),pagerWrap=$('<div style="padding:15px 0;display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap">').appendTo(root),pager=$('<div class="btn-group" role="navigation" aria-label="Страницы списка">').appendTo(pagerWrap);
    size.appendTo(pagerWrap);
    var bulkBar=$('<div class="cb-bulk-actions" style="margin:15px 0">').appendTo(root);
    var bulkCount=$('<span style="margin-right:15px">').appendTo(bulkBar);
    var bulkApprove=$('<button type="button" class="btn btn-success" style="margin-right:8px">Одобрить</button>').appendTo(bulkBar);
    var bulkDisable=$('<button type="button" class="btn btn-danger">Отключить</button>').appendTo(bulkBar);
    var metadataExport=$('<button type="button" class="btn btn-default" style="margin-left:8px">Выгрузить метатеги</button>').appendTo(bulkBar);
    var metadataImport=$('<button type="button" class="btn btn-default" style="margin-left:8px">Загрузить метатеги</button>').appendTo(bulkBar);
    var urlExport=$('<button type="button" class="btn btn-default" style="margin-left:8px">Выгрузить URL адреса</button>').appendTo(bulkBar);
    $('<p class="text-muted" style="margin-top:8px">').text('Выбор действует только на текущей странице. Объекты с аналогами доступны для выгрузки метатегов. Для группового одобрения и отключения выберите объекты без аналогов. Загрузка метатегов работает без выбора объектов. Для одобрения выберите только ожидающие модерации объекты с завершённым поиском. «Отключить» отключает выбранные объекты.').appendTo(bulkBar);
    var rows=[],placementDirections=[],page=1,pages=1,total=0,csrf='',canModerate=false,busy=false,xhr=null,sequence=0,timer=null,selected={},fetching=false;
    function eligible(row){return canModerate && row.state!=='disabled' && !(row.analogSearch && row.analogSearch.matches.length);}
    function chosen(){return rows.filter(function(row){return selected[row.id] && canModerate;});}
    function updateSelection(){
        var available=canModerate?rows:[],picked=chosen();
        selectAll.prop('disabled',busy||fetching||!available.length).prop('checked',available.length>0&&picked.length===available.length).prop('indeterminate',picked.length>0&&picked.length<available.length);
        bulkBar.toggle(canModerate);bulkCount.text('Выбрано: '+picked.length);
        bulkApprove.prop('disabled',busy||fetching||!picked.length||picked.some(function(row){return !eligible(row)||row.state!=='pending'||!row.analogSearch;}));
        bulkDisable.prop('disabled',busy||fetching||!picked.length||picked.some(function(row){return !eligible(row);}));
        metadataExport.prop('disabled',busy||fetching||!picked.length);
        urlExport.prop('disabled',busy||fetching||!picked.length);
        metadataImport.prop('disabled',busy||fetching||!csrf);
    }
    selectAll.on('change',function(){var checked=this.checked;selected={};if(checked && canModerate)rows.forEach(function(row){selected[row.id]=true;});render();});
    bulkApprove.on('click',function(){bulkChange('approve');});
    bulkDisable.on('click',function(){bulkChange('disable');});
    metadataExport.on('click',function(){if(!busy&&!fetching&&canModerate)cbMetadataExport(chosen().map(function(row){return Number(row.id);}),csrf);});
    metadataImport.on('click',function(){if(!busy&&!fetching&&canModerate)cbMetadataImport(csrf);});
    urlExport.on('click',function(){
        var picked=chosen();
        if(busy||fetching||!canModerate||!picked.length)return;
        var missing=picked.filter(function(row){return typeof row.url!=='string'||!/^https:\/\/санатории-россии\.рф\/[^\s]+$/.test(row.url);});
        if(missing.length){
            message.attr('class','alert alert-danger').text('Не удалось выгрузить URL: у объектов '+missing.map(function(row){return row.id;}).join(', ')+' нет корректной ссылки. Обновите список.');
            return;
        }
        var text=picked.map(function(row){return row.url;}).join('\r\n')+'\r\n';
        var url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
        var link=document.createElement('a');
        link.href=url;link.download='comfort-booking-urls.txt';
        document.body.appendChild(link);link.click();link.remove();
        setTimeout(function(){URL.revokeObjectURL(url);},60000);
        message.attr('class','alert alert-info').text('Файл URL подготовлен. Объектов: '+picked.length+'.');
    });
    function responseError(response,fallback){
        var result=response.responseJSON;
        if(!result && response.responseText){
            try { result=JSON.parse(response.responseText); } catch(e) { return fallback; }
        }
        return result && typeof result.error==='string' && result.error ? result.error : fallback;
    }
    function showError(response){message.attr('class','alert alert-danger').text(responseError(response,'Не удалось связаться с сайтом. Обновите список и проверьте статус.'));}
    function render(){
        body.empty();pager.empty();
        rows.forEach(function(row){
            var tr=$('<tr>').appendTo(body);
            $('<input type="checkbox" class="cb-row-select">').attr('aria-label','Выбрать '+row.name).prop('disabled',busy||fetching||!canModerate).prop('checked',!!selected[row.id]&&canModerate).on('change',function(){if(this.checked)selected[row.id]=true;else delete selected[row.id];updateSelection();}).appendTo($('<td>').appendTo(tr));
            $('<td>').append($('<div>').text(row.id),$('<br>'),$('<div>').text(row.property_id)).appendTo(tr);
            $('<td>').text(labels[row.state]||row.state).appendTo(tr);
            var direction=$('<td>').appendTo(tr);
            (row.direction||'—').split(' / ').forEach(function(part,i){
                if(i)direction.append($('<br>'));
                direction.append($('<span>').text((i?'/ ':'')+part));
            });
            var name=$('<td style="min-width:280px">').appendTo(tr);
            if(/^https:\/\/санатории-россии\.рф\//.test(row.url)) $('<a target="_blank" rel="noopener noreferrer">').attr('href',row.url).text(row.name).appendTo(name);
            else name.text(row.name);
            var objectButtons = $('<div style="display:flex;align-items:center;gap:6px;margin:6px 0">').appendTo(name);
            $('<button type="button" class="btn btn-default btn-sm">').text('Шахматка').on('click', function () {
                openComfortBookingCalendar(row.id, csrf, function (text) {
                    message.attr('class', 'alert alert-danger').text(text);
                });
            }).appendTo(objectButtons);
            if (canModerate) {
                $('<button type="button" class="btn btn-default btn-sm">').text('Изменить данные на сайте').on('click', function () {
                    window.cbEditorialOpen(row, csrf, load);
                }).appendTo(objectButtons);
            }
            var analogs=$('<div class="cb-analogs" style="margin:8px 0">').appendTo(name);
            if(!row.analogSearch)$('<div class="text-warning">').text('Поиск похожих объектов ещё не выполнен.').appendTo(analogs);
            else if(!row.analogSearch.matches.length)$('<div class="text-muted">').text('Поиск похожих объектов не дал результатов.').appendTo(analogs);
            else {
                $('<strong>').text('Похожие объекты на сайте:').appendTo(analogs);
                row.analogSearch.matches.forEach(function(item){
                    var line=$('<div>').appendTo(analogs);
                    if(/^https:\/\/санатории-россии\.рф\//.test(item.url))$('<a target="_blank" rel="noopener noreferrer">').attr('href',item.url).text(item.name).appendTo(line);
                    else line.text(item.name);
                    line.append(document.createTextNode(' — ID '+item.id));
                    if(item.unavailableReason)line.append(document.createTextNode('. '+item.unavailableReason));
                });
            }
            var cleanup=row.nameCleanup, cleanupText='Очистка названия: ещё не выполнена.';
            if(cleanup){
                if(cleanup.outcome==='changed')cleanupText='Очистка названия: «'+cleanup.original_name+'» → «'+cleanup.cleaned_name+'».';
                else if(cleanup.outcome==='needs_review')cleanupText='Очистка названия: нужна ручная проверка — после удаления типа не остаётся названия.';
                else cleanupText='Очистка названия: проверено, изменений не требуется.';
            }
            $('<div class="cb-name-cleanup text-muted" style="margin:8px 0">').text(cleanupText).appendTo(name);
            $('<div class="text-muted">').text('Тип объекта: '+(row.object_type||'—')).appendTo(name);
            $('<div class="text-muted">').text('Адрес: '+(row.address||'—')).appendTo(name);
            $('<div class="text-muted">').text('Телефон: '+((row.phones||[]).join(', ')||'—')).appendTo(name);
            $('<div class="text-muted">').text('E-mail: '+((row.emails||[]).join(', ')||'—')).appendTo(name);
            var rules=$('<div class="small text-muted" style="margin-top:8px">').appendTo(name);
            $('<strong>').text('Условия отмены:').appendTo(rules);
            if(!row.cancellation||!row.cancellation.length)$('<div>').text('Условия по тарифам пока не получены.').appendTo(rules);
            (row.cancellation||[]).forEach(function(rule){
                $('<div style="margin-top:6px">').append($('<strong>').text('Тарифы: '+rule.rates.join(', '))).appendTo(rules);
                rule.lines.forEach(function(line){$('<div>').text(line).appendTo(rules);});
            });
            var actions=$('<td style="white-space:nowrap">').appendTo(tr);
            if(canModerate&&row.state!=='disabled'){
                if(row.state==='pending')$('<button type="button" class="btn btn-success btn-sm" style="margin-right:5px">').text('Одобрить').prop('disabled',busy||!row.analogSearch).on('click',function(){change(row,'approve');}).appendTo(actions);
                $('<button type="button" class="btn btn-danger btn-sm">').text('Отключить').prop('disabled',busy).on('click',function(){change(row,'disable');}).appendTo(actions);
            }
        });
        if(!rows.length)$('<tr>').append($('<td colspan="6">').text('Объекты не найдены.')).appendTo(body);
        info.text('Найдено: '+total+'. Страница '+page+' из '+pages+'. Сначала ожидающие модерации, затем одобренные и отключённые; новые — выше.');
        function button(label,target,disabled,active){$('<button type="button" class="btn">').addClass(active?'btn-primary':'btn-default').text(label).prop('disabled',disabled||busy).on('click',function(){page=target;load();}).appendTo(pager);}
        button('«',1,page===1);button('‹',page-1,page===1);
        for(var n=Math.max(1,page-2);n<=Math.min(pages,page+2);n++)button(String(n),n,n===page,n===page);
        button('›',page+1,page===pages);button('»',pages,page===pages);
        updateSelection();
    }
    function load(notice){
        if(busy)return;selected={};fetching=true;render();
        clearTimeout(timer);var seq=++sequence;if(xhr)xhr.abort();loading.show();refresh.prop('disabled',true);message.empty().removeClass('alert alert-danger');
        xhr=$.ajax({url:'comfort_booking.php',type:'POST',dataType:'json',timeout:45000,data:{action:'list',page:page,perPage:size.val(),search:search.val(),status:status.val(),typeId:typeFilter.val(),directionIds:JSON.stringify(appliedDirections)}})
            .done(function(result){
                if(seq!==sequence||!$.contains(document,root[0]))return;
                var selectedType=typeFilter.val();typeFilter.empty();
                $('<option value="0">').text('Все типы объектов').appendTo(typeFilter);
                (result.data.types||[]).forEach(function(item){$('<option>').val(item.id).text(item.name).appendTo(typeFilter);});
                typeFilter.val(selectedType).prop('disabled',false);
                renderDirections(result.data.directions||[]);
                comfort_booking_count(result.data.pendingCount);placementDirections=result.data.placementDirections||[];rows=result.data.rows;page=result.data.page;pages=result.data.pages;total=result.data.total;csrf=result.csrf;canModerate=result.canModerate;render();
            }).fail(function(response,why){if(why!=='abort'&&seq===sequence)showError(response);})
            .always(function(){if(seq===sequence){fetching=false;loading.hide();refresh.prop('disabled',busy);render();if(typeof notice==='string')message.attr('class','alert alert-info').text(notice);}});
    }
    function bulkChange(action){
        var picked=chosen();
        if(busy||fetching||!picked.length||picked.some(function(row){return !eligible(row);})||(action==='approve'&&picked.some(function(row){return row.state!=='pending'||!row.analogSearch;})))return;
        if(!confirm((action==='approve'?'Одобрить':'Отключить')+' выбранные объекты ('+picked.length+')?'))return;
        clearTimeout(timer);busy=true;render();
        form.find('input,select,button').prop('disabled',true);size.prop('disabled',true);
        var index=0,done=0,errors=[];
        function finish(uncertain){
            busy=false;selected={};form.find('input,select,button').prop('disabled',false);size.prop('disabled',false);
            var note='Успешно '+(action==='approve'?'одобрено':'отключено')+': '+done+' из '+picked.length+'.';
            if(errors.length)note+=' Ошибки: '+errors.join('; ')+'.';
            if(uncertain)note+=' Обработка остановлена из-за ошибки связи. Проверьте обновлённые статусы перед повтором.';
            load(note);
        }
        function next(){
            if(index===picked.length){finish(false);return;}
            var row=picked[index++];
            message.attr('class','alert alert-info').text('Обработка '+index+' из '+picked.length+'…');
            $.ajax({url:'comfort_booking.php',type:'POST',dataType:'json',timeout:45000,data:{action:'bulk-'+action,id:row.id,expected:row.state,csrf:csrf}})
                .done(function(){done++;next();})
                .fail(function(response){errors.push('ID '+row.id+': '+(responseError(response,'нет подтверждения')));if(response.status===409)next();else finish(true);});
        }
        next();
    }
    function change(row,action){
        if(busy)return;
        if(action==='approve'){approvalDialog(row);return;}
        var question='Отключить «'+row.name+'»? Объект исчезнет с сайта, входящие обновления не будут применяться.';
        if(!confirm(question))return;
        submitChange(row,action,0);
    }
    function submitChange(row,action,replaceId,dialog,locationId){
        if(busy)return;
        busy=true;render();message.empty().removeClass('alert alert-danger');
        if(dialog)dialog.find('button,select').prop('disabled',true);
        var data={action:action,id:row.id,expected:row.state,csrf:csrf,replaceId:replaceId};
        if(action==='approve' && locationId!==undefined)data.locationId=locationId;
        $.ajax({url:'comfort_booking.php',type:'POST',dataType:'json',timeout:45000,data:data})
            .done(function(){if(dialog)dialog.modal('hide');busy=false;load();})
            .fail(function(response){
                if(dialog)dialog.find('[role=alert]').text(responseError(response,'Связь прервана. Закройте окно и обновите список перед повтором.'));
                else showError(response);
            }).always(function(){busy=false;render();if(dialog)dialog.find('button,select').prop('disabled',false);});
    }
    function approvalDialog(row){
        if($('#cb-approval-modal').length)return;
        var modal=$('<div id="cb-approval-modal" class="modal fade" tabindex="-1" role="dialog" aria-labelledby="cb-approval-title">').appendTo('body');
        var content=$('<div class="modal-content">').appendTo($('<div class="modal-dialog">').appendTo(modal));
        $('<div class="modal-header">').append($('<h4 id="cb-approval-title" class="modal-title">').text('Одобрить «'+row.name+'»')).appendTo(content);
        var body=$('<div class="modal-body">').appendTo(content);
        $('<label for="cb-replacement">').text('Объект для замены').appendTo(body);
        var choice=$('<select id="cb-replacement" class="form-control">').appendTo(body);
        $('<option value="0">').text('не заменять никакой объект').appendTo(choice);
        ((row.analogSearch && row.analogSearch.matches)||[]).forEach(function(item){
            var label=item.name+' — ID '+item.id;
            var option=$('<option>').val(item.id).text(label).appendTo(choice);
            if(item.unavailableReason){
                option.prop('disabled',true);
                $('<p class="text-muted">').text(label+'. '+item.unavailableReason).appendTo(body);
            }
        });
        $('<label for="cb-approval-location" style="margin-top:15px">').text('Регион / город размещения').appendTo(body);
        var location=$('<select id="cb-approval-location" class="form-control" required>').appendTo(body);
        $('<option value="">').text('Выберите регион или город').appendTo(location);
        placementDirections.forEach(function(item){
            $('<option>').val(item.id).text(item.path||item.name).appendTo(location);
        });
        location.val(String(row.location_id||''));
        if(!location.val())location.val('');
        $('<p class="text-muted" style="margin-top:8px">').text('Выбранный регион или город определяет размещение в каталоге и сохраняется при обновлениях Comfort Booking. URL страницы сохраняется; при замене используется URL аналога.').appendTo(body);
        var help=$('<p style="margin-top:15px">').appendTo(body);
        choice.on('change',function(){
            help.text(choice.val()==='0'
                ? 'Объект будет одобрен как самостоятельный, со своей страницей на сайте.'
                : 'При замене аналог будет отключён на сайте и в СРМ. Его URL, материал, SEO и вопросы сохранятся. Цены, номера и инфраструктура будут от Comfort Booking.');
        }).trigger('change');
        $('<div class="text-danger" role="alert">').appendTo(body);
        var footer=$('<div class="modal-footer">').appendTo(content);
        var approveButton=$('<button type="button" class="btn btn-success">').text('Одобрить').on('click',function(){
            if(!location.val()){
                modal.find('[role=alert]').text('Выберите регион или город размещения.');return;
            }
            submitChange(row,'approve',Number(choice.val()),modal,Number(location.val()));
        }).appendTo(footer);
        location.on('change',function(){approveButton.prop('disabled',busy||!location.val());}).trigger('change');
        $('<button type="button" class="btn btn-default">').text('Отмена').on('click',function(){if(!busy)modal.modal('hide');}).appendTo(footer);
        modal.on('hidden.bs.modal',function(){modal.remove();}).modal({backdrop:'static',keyboard:false});
    }
    reset.on('click',function(){search.val('');status.val('');typeFilter.val('0');selectedDirections=[];appliedDirections=[];directionSearch.val('');filterDirections();directionCaption();page=1;load();});
    refresh.on('click',function(){if(!busy)load();});
    form.on('submit',function(e){e.preventDefault();if(busy)return;appliedDirections=selectedDirections.slice();directionFilter.prop('open',false);page=1;load();});
    search.on('input',function(){clearTimeout(timer);page=1;timer=setTimeout(load,350);});
    status.add(size).add(typeFilter).on('change',function(){page=1;load();});load();
}

// Counts are read from the website, never stored in CRM.
var comfortBookingCountRequest=null,comfortBookingCountSequence=0;
function comfort_booking_count(value){
    var menu=$('#comfort_booking_menu');if(!menu.length)return;
    var seq=++comfortBookingCountSequence;
    if(comfortBookingCountRequest)comfortBookingCountRequest.abort();
    function show(count){
        var badge=menu.find('.badge');
        if(Number(count)>0){
            if(!badge.length)badge=$('<span class="badge count-red pull-right">').appendTo(menu.find('a'));
            badge.text(count).attr('title','Ожидают модерации');
        }else badge.remove();
    }
    if(typeof value==='number'){show(value);return;}
    comfortBookingCountRequest=$.ajax({url:'comfort_booking.php',type:'POST',dataType:'json',timeout:45000,data:{action:'count'}})
        .done(function(result){if(seq===comfortBookingCountSequence)show(result.data.pendingCount);});
}

function comfort_booking_analytics() {
    select_menu('comfort_booking_analytics_menu');
    var root = $('<div>').appendTo($('#body').empty());
    $('<h3>').text('Comfort Booking Analytics').appendTo(root);
    comfort_booking_metrics(root);
    var refresh = $('<button type="button" class="btn btn-default">Обновить</button>').appendTo(root);
    var status = $('<p role="status" class="text-muted">').appendTo(root);
    var body = $('<div>').appendTo(root);
    function table(title, headers, rows) {
        $('<h4>').text(title).appendTo(body);
        if (!rows.length) {
            $('<p>').text('Нет записей').appendTo(body);
            return;
        }
        var t = $('<table class="table table-bordered table-striped">').appendTo(body);
        var head = $('<tr>').appendTo($('<thead>').appendTo(t));
        headers.forEach(function(label) { $('<th>').text(label).appendTo(head); });
        var target = $('<tbody>').appendTo(t);
        rows.forEach(function(values) {
            var row = $('<tr>').appendTo(target);
            values.forEach(function(value) { $('<td>').text(value).appendTo(row); });
        });
    }
    function date(ts) {
        return new Date(Number(ts)*1000).toLocaleString('ru-RU', {timeZone:'Europe/Moscow'});
    }
    function load() {
        refresh.prop('disabled',true);
        status.text('Загрузка данных с сайта…');
        $.ajax({url:'comfort_booking.php',type:'POST',dataType:'json',timeout:45000,data:{action:'analytics'}})
            .done(function(result) {
                if (!result.success) { status.text('Не удалось загрузить аналитику.'); return; }
                var d=result.data;
                body.empty();
                status.text('Данные на '+date(d.now)+' МСК');
                if(d.incoming) {
                    var inbox=d.incoming, summary=inbox.summary;
                    table('Принятые обновления цен, наличия и ограничений',
                        ['Ожидают применения','Объектов','Возраст старейшего, с','С ошибкой; повторяются автоматически'],
                        [[summary.jobs,summary.hotels,summary.oldest_seconds,summary.errors||0]]);
                    $('<p class="text-muted">').text('Успешный приём означает сохранение в очереди. Применение показано отдельно. Ожидающие обновления не блокируют создание и изменение брони: используются последние применённые данные.').appendTo(body);
                    table('Применение обновлений за 24 часа',
                        ['Результат','Запросов','От сохранения до завершения, среднее (с)','Максимум (с)'],inbox.completed.map(function(r) {
                            return [r.state==='done'?'Применено':'Заменено отключением объекта',r.jobs,Math.round(Number(r.avg_seconds)),r.max_seconds];
                        }));
                    table('Ожидающие обновления · первые 60 записей',
                        ['ID задания','ID объекта на сайте','Принято, МСК','Неудачных попыток','Последняя ошибка','Следующая попытка, МСК'],inbox.rows.map(function(r) {
                            return [r.id,r.resort_id,date(r.created),r.attempts,Number(r.error_code)?r.error_code:'—',date(r.available_at)];
                        }));
                }
                table('Очередь сейчас',['Состояние','Заданий','Возраст старейшего, с'],d.queue.map(function(r) {
                    return [Number(r.state)===0?'В очереди':'В работе',r.jobs,r.oldest];
                }));
                table('Завершённые задания за 24 часа',['Событие','Заданий','От приёма до завершения, среднее (с)','Максимум (с)'],d.completed.map(function(r) {
                    return [r.event,r.jobs,r.avg_sec,r.max_sec];
                }));
                table('Ошибки и задержки от 5 минут · последние 60 записей за сутки и текущие задержки',
                    ['Время, МСК','ID задания','ID объекта CB','Событие','Причина','Попыток','От приёма, с'],d.incidents.map(function(r) {
                        return [date(r.occurred),r.id,r.property_id,r.event,r.reason,r.attempts,r.seconds];
                    }));
                if(d.mapping) {
                    var labels={waiting_tl:'Ожидание TL',incomplete_catalogue:'Неполный каталог',exhausted_retries:'Исчерпаны повторы',unknown:'Недостаточно данных'};
                    var explanations={
                        waiting_tl:'Нужные пары есть в нашем каталоге. Проверки TL продолжаются с интервалом.',
                        incomplete_catalogue:'Часть пар недоступна в нашей выдаче. Требуется проверка или обновление каталога.',
                        exhausted_retries:'Нужные пары есть в нашем каталоге, но лимит попыток достигнут. Это задание больше не повторяется.',
                        unknown:'Сохранённых данных недостаточно для определения причины.'
                    };
                    var keys=['waiting_tl','incomplete_catalogue','exhausted_retries'];
                    if(d.mapping.groups.unknown && Number(d.mapping.groups.unknown.objects)) keys.push('unknown');
                    table('Незавершённые сопоставления',['Причина','Объектов','Пар без идентификаторов','Что происходит'],keys.map(function(key) {
                        var group=d.mapping.groups[key];
                        return [labels[key],group.objects,group.pairs,explanations[key]];
                    }));
                    $('<p class="text-muted">').text('Причины определены по последним сохранённым ответам TL и текущему каталогу сайта. Это количество объектов, а не заданий в активной очереди. Неполный каталог показывается отдельно независимо от числа попыток. Лимит повторов: '+d.mapping.retryLimit+'.').appendTo(body);
                    keys.forEach(function(key) {
                        var group=d.mapping.groups[key];
                        if(!Number(group.objects)) return;
                        table(labels[key]+' · до 10 примеров',
                            ['ID объекта CB','Попыток','Пар без идентификаторов','Из них отсутствуют в каталоге','Категория / тариф (до 5 пар)','Ответ сохранён, МСК'],
                            group.samples.map(function(r) {return [r.property,r.attempts,r.count,r.missing,r.pairs,date(r.checkedAt)];}));
                    });
                } else {
                    table('Незавершённые проверки сопоставлений · объектов: '+d.waiting+' (до 10 примеров)',
                        ['ID объекта CB','Попыток','Пар без идентификаторов','Категория / тариф (до 5 пар)'],d.samples.map(function(r) {
                            return [r.property,r.attempts,r.count,r.pairs];
                        }));
                }
                table('Приём запросов цен и наличия · текущий и предыдущие 23 часа',
                    ['Начало часа, МСК','Результат','Запросов','Ожидание блокировки, ср. / макс. (мс)','Запись, ср. / макс. (мс)','Обработка, ср. / макс. (мс)'],d.updates.map(function(r) {
                        return [date(r.hour_start),Number(r.error_code)===0?'Принято':'Ошибка '+r.error_code,r.requests,
                            r.avg_wait+' / '+r.max_wait_ms,r.avg_write+' / '+r.max_write_ms,r.avg_total+' / '+r.max_total_ms];
                    }));
            }).fail(function() { status.text('Не удалось получить данные сайта. Попробуйте обновить.'); })
            .always(function() { refresh.prop('disabled',false); });
    }
    refresh.on('click',load);
    load();
}

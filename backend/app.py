from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func
from datetime import datetime
import uuid
import os
from user_agents import parse
import requests
import json

app = Flask(__name__)
CORS(app)

# Configuração do banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///cyberstudy.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ==================== MODELOS ====================

class Participant(db.Model):
    __tablename__ = 'participants'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), unique=True, nullable=False)
    user_agent = db.Column(db.String(500))
    device_type = db.Column(db.String(50))  # mobile, tablet, desktop
    browser = db.Column(db.String(100))
    os = db.Column(db.String(100))
    ip_address = db.Column(db.String(50))
    country = db.Column(db.String(100))
    state = db.Column(db.String(100))
    city = db.Column(db.String(100))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    session_start = db.Column(db.DateTime, default=datetime.utcnow)
    session_end = db.Column(db.DateTime)
    duration_minutes = db.Column(db.Float)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class SociodemographicData(db.Model):
    __tablename__ = 'sociodemographic_data'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    age = db.Column(db.Integer)
    gender = db.Column(db.String(50))  # masculino, feminino, outro
    education = db.Column(db.String(100))
    occupation = db.Column(db.String(100))
    marital_status = db.Column(db.String(50))
    income = db.Column(db.String(100))
    internet_hours = db.Column(db.Float)
    chronic_condition = db.Column(db.String(100))
    medications = db.Column(db.Boolean)
    psychiatric_history = db.Column(db.Boolean)
    health_search_frequency = db.Column(db.String(50))
    healthcare_access = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class BAIResponse(db.Model):
    __tablename__ = 'bai_responses'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    responses = db.Column(db.JSON)  # Lista de respostas (0-3 para cada item)
    total_score = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class CSS12Response(db.Model):
    __tablename__ = 'css12_responses'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    responses = db.Column(db.JSON)  # Lista de respostas (0-4 para cada item)
    total_score = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class GSEResponse(db.Model):
    __tablename__ = 'gse_responses'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    responses = db.Column(db.JSON)  # Lista de respostas (1-4 para cada item)
    total_score = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class IGTSummary(db.Model):
    __tablename__ = 'igt_summary'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    total_trials = db.Column(db.Integer, default=100)
    final_balance = db.Column(db.Float)
    net1 = db.Column(db.Float)  # Tentativas 1-20
    net2 = db.Column(db.Float)  # Tentativas 21-40
    net3 = db.Column(db.Float)  # Tentativas 41-60
    net4 = db.Column(db.Float)  # Tentativas 61-80
    net5 = db.Column(db.Float)  # Tentativas 81-100
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class IGTTrial(db.Model):
    __tablename__ = 'igt_trials'
    
    id = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.String(36), db.ForeignKey('participants.participant_id'))
    trial_number = db.Column(db.Integer)
    deck_chosen = db.Column(db.String(1))  # A, B, C, D
    gain = db.Column(db.Float)
    loss = db.Column(db.Float)
    net = db.Column(db.Float)
    balance = db.Column(db.Float)
    reaction_time = db.Column(db.Float)  # em ms
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# ==================== FUNÇÕES AUXILIARES ====================

def get_client_ip():
    """Obter IP do cliente"""
    if request.headers.getlist("X-Forwarded-For"):
        return request.headers.getlist("X-Forwarded-For")[0]
    return request.remote_addr

def parse_user_agent():
    """Parse do user-agent"""
    ua_string = request.headers.get('User-Agent', '')
    ua = parse(ua_string)
    
    device_type = 'desktop'
    if ua.is_mobile:
        device_type = 'mobile'
    elif ua.is_tablet:
        device_type = 'tablet'
    
    return {
        'user_agent': ua_string,
        'device_type': device_type,
        'browser': str(ua.browser.family),
        'os': str(ua.os.family),
    }

def get_geolocation(ip_address):
    """Obter geolocalização por IP (usando IP-API)"""
    try:
        response = requests.get(f'https://ip-api.com/json/{ip_address}')
        data = response.json()
        if data['status'] == 'success':
            return {
                'country': data.get('country'),
                'state': data.get('regionName'),
                'city': data.get('city'),
                'latitude': data.get('lat'),
                'longitude': data.get('lon'),
            }
    except Exception as e:
        print(f'Erro ao obter geolocalização: {e}')
    
    return {
        'country': None,
        'state': None,
        'city': None,
        'latitude': None,
        'longitude': None,
    }

# ==================== ROTAS ====================

@app.route('/api/study/initialize-session', methods=['POST'])
def initialize_session():
    """Inicializar uma nova sessão de estudo"""
    try:
        participant_id = str(uuid.uuid4())
        ip_address = get_client_ip()
        ua_data = parse_user_agent()
        geo_data = get_geolocation(ip_address)
        
        participant = Participant(
            participant_id=participant_id,
            ip_address=ip_address,
            **ua_data,
            **geo_data,
        )
        
        db.session.add(participant)
        db.session.commit()
        
        return jsonify({
            'participant_id': participant_id,
            'session_start': participant.session_start.isoformat(),
            'device_type': ua_data['device_type'],
            'browser': ua_data['browser'],
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-consent/<participant_id>', methods=['POST'])
def save_consent(participant_id):
    """Salvar consentimento"""
    try:
        participant = Participant.query.filter_by(participant_id=participant_id).first()
        if not participant:
            return jsonify({'error': 'Participante não encontrado'}), 404
        
        db.session.commit()
        return jsonify({'success': True}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-sociodemographic/<participant_id>', methods=['POST'])
def save_sociodemographic(participant_id):
    """Salvar dados sociodemográficos"""
    try:
        data = request.json
        
        socio = SociodemographicData(
            participant_id=participant_id,
            age=data.get('age'),
            gender=data.get('gender'),
            education=data.get('education'),
            occupation=data.get('occupation'),
            marital_status=data.get('maritalStatus'),
            income=data.get('income'),
            internet_hours=data.get('internetHours'),
            chronic_condition=data.get('chronicCondition'),
            medications=data.get('medications') == True,
            psychiatric_history=data.get('psychiatricHistory') == True,
            health_search_frequency=data.get('healthSearchFrequency'),
            healthcare_access=data.get('healthcareAccess'),
        )
        
        db.session.add(socio)
        db.session.commit()
        
        return jsonify({'success': True}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-bai/<participant_id>', methods=['POST'])
def save_bai(participant_id):
    """Salvar respostas do BAI"""
    try:
        data = request.json
        responses = data.get('responses', [])
        total_score = sum(responses)
        
        bai = BAIResponse(
            participant_id=participant_id,
            responses=responses,
            total_score=total_score,
        )
        
        db.session.add(bai)
        db.session.commit()
        
        return jsonify({'success': True, 'total_score': total_score}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-css12/<participant_id>', methods=['POST'])
def save_css12(participant_id):
    """Salvar respostas da CSS-12"""
    try:
        data = request.json
        responses = data.get('responses', [])
        total_score = sum(responses)
        
        css12 = CSS12Response(
            participant_id=participant_id,
            responses=responses,
            total_score=total_score,
        )
        
        db.session.add(css12)
        db.session.commit()
        
        return jsonify({'success': True, 'total_score': total_score}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-gse/<participant_id>', methods=['POST'])
def save_gse(participant_id):
    """Salvar respostas da GSE"""
    try:
        data = request.json
        responses = data.get('responses', [])
        total_score = sum(responses)
        
        gse = GSEResponse(
            participant_id=participant_id,
            responses=responses,
            total_score=total_score,
        )
        
        db.session.add(gse)
        db.session.commit()
        
        return jsonify({'success': True, 'total_score': total_score}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/save-igt/<participant_id>', methods=['POST'])
def save_igt(participant_id):
    """Salvar dados do IGT"""
    try:
        data = request.json
        trials = data.get('trials', [])
        final_balance = data.get('finalBalance', 0)
        
        # Calcular nets
        nets = {
            'net1': sum([t['net'] for t in trials if 0 <= t['trialNumber'] < 20]),
            'net2': sum([t['net'] for t in trials if 20 <= t['trialNumber'] < 40]),
            'net3': sum([t['net'] for t in trials if 40 <= t['trialNumber'] < 60]),
            'net4': sum([t['net'] for t in trials if 60 <= t['trialNumber'] < 80]),
            'net5': sum([t['net'] for t in trials if 80 <= t['trialNumber'] < 100]),
        }
        
        # Salvar resumo
        summary = IGTSummary(
            participant_id=participant_id,
            total_trials=len(trials),
            final_balance=final_balance,
            **nets,
        )
        db.session.add(summary)
        
        # Salvar tentativas individuais
        for trial in trials:
            igt_trial = IGTTrial(
                participant_id=participant_id,
                trial_number=trial['trialNumber'],
                deck_chosen=trial['deckChosen'],
                gain=trial['gain'],
                loss=trial['loss'],
                net=trial['net'],
                balance=trial['balance'],
                reaction_time=trial.get('reactionTime'),
            )
            db.session.add(igt_trial)
        
        db.session.commit()
        
        return jsonify({'success': True, 'nets': nets}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/study/complete/<participant_id>', methods=['POST'])
def complete_study(participant_id):
    """Marcar estudo como concluído"""
    try:
        participant = Participant.query.filter_by(participant_id=participant_id).first()
        if not participant:
            return jsonify({'error': 'Participante não encontrado'}), 404
        
        participant.session_end = datetime.utcnow()
        participant.duration_minutes = (participant.session_end - participant.session_start).total_seconds() / 60
        participant.completed = True
        
        db.session.commit()
        
        return jsonify({'success': True}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ==================== ROTAS DE ADMIN ====================

@app.route('/api/admin/metrics', methods=['GET'])
def get_metrics():
    """Obter métricas gerais"""
    try:
        total_participants = Participant.query.count()
        completed_participants = Participant.query.filter_by(completed=True).count()
        completion_rate = (completed_participants / total_participants * 100) if total_participants > 0 else 0
        
        avg_duration = db.session.query(func.avg(Participant.duration_minutes)).scalar() or 0
        
        return jsonify({
            'total_participants': total_participants,
            'completed_participants': completed_participants,
            'completion_rate': round(completion_rate, 2),
            'average_duration_minutes': round(avg_duration, 2),
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/participants', methods=['GET'])
def get_participants():
    """Obter lista de participantes"""
    try:
        participants = Participant.query.all()
        data = []
        for p in participants:
            data.append({
                'participant_id': p.participant_id,
                'device_type': p.device_type,
                'browser': p.browser,
                'state': p.state,
                'completed': p.completed,
                'duration_minutes': p.duration_minutes,
                'session_start': p.session_start.isoformat(),
            })
        return jsonify(data), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/export/<table_name>', methods=['GET'])
def export_data(table_name):
    """Exportar dados de uma tabela"""
    try:
        format_type = request.args.get('format', 'json')
        
        models = {
            'participants': Participant,
            'sociodemographic_data': SociodemographicData,
            'bai_responses': BAIResponse,
            'css12_responses': CSS12Response,
            'gse_responses': GSEResponse,
            'igt_summary': IGTSummary,
            'igt_trials': IGTTrial,
        }
        
        if table_name not in models:
            return jsonify({'error': 'Tabela não encontrada'}), 404
        
        Model = models[table_name]
        rows = Model.query.all()
        
        data = []
        for row in rows:
            data.append({col.name: getattr(row, col.name) for col in row.__table__.columns})
        
        if format_type == 'json':
            return jsonify(data), 200
        elif format_type == 'csv':
            import csv
            import io
            
            output = io.StringIO()
            if data:
                writer = csv.DictWriter(output, fieldnames=data[0].keys())
                writer.writeheader()
                writer.writerows(data)
            
            return output.getvalue(), 200, {'Content-Disposition': f'attachment; filename={table_name}.csv'}
        else:
            return jsonify({'error': 'Formato não suportado'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== INICIALIZAÇÃO ====================

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    debug = os.environ.get('FLASK_DEBUG') == '1'
    host = os.environ.get('HOST', '127.0.0.1')
    app.run(debug=debug, host=host, port=8000)

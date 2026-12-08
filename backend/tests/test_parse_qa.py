from app.schemas.recall_card import RecallAnalysis


def test_analysis_schema_defaults():
    analysis = RecallAnalysis()
    assert analysis.flow_beats == []
    assert analysis.anchors == []
    assert analysis.key_chunks == []
